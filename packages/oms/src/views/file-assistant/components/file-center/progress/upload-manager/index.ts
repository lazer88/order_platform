import { multipartUpload } from '@/api/file-assistant'
import {
	MAX_CONCURRENT_CHUNKS_SIZE,
	MAX_CONCURRENT_FILE_SIZE,
	MAX_FILE_CACHES_COUNT,
	MAX_FILE_CACHES_SIZE,
	STATUS
} from './config'
import { Columns, RecordType, Subscriber } from './interface'
import { getFileListInfo, getFileUploadInfo } from './utils'
import { createStore, del, get, set } from '@shared/deps/idb-keyval'
import axios from 'axios'
import store from '@/store'
import _ from '@shared/deps/lodash'

const { VITE_APP_NAME, VITE_APP_ENV } = import.meta.env
const { user } = store.getState().counter
const { rootOrgId = 0, id = 0 } = user

const FILE_CENTER_KEY = `${VITE_APP_ENV.toLocaleUpperCase()}_${rootOrgId}_${id}`
const FILE_CENTER_CHUNKS_KEY = `${VITE_APP_ENV.toLocaleUpperCase()}_${rootOrgId}_${id}`
const fileStore = createStore('file-assistant', VITE_APP_NAME)

// ============== 全局上传管理器 (独立于组件) ==============
class FileUploadManager {
	private static instance: FileUploadManager
	private records: Columns[] = []
	private queue: string[] = []
	private currentCount = 0
	private subscribers: Partial<Subscriber>[] = []

	private constructor() {
		// 初始化时恢复本地存储的状态
		get(FILE_CENTER_KEY, fileStore).then((data: Columns[] | null) => {
			const list = data?.map(record => {
				const { id, chunks, ...rest } = record
				return get<Blob[]>(`${FILE_CENTER_CHUNKS_KEY}_${id}`).then(files => {
					const list = chunks.map((chunk, index) => {
						return { ...chunk, blob: files?.[index] || new Blob([]) }
					})
					return {
						id,
						chunks: list,
						...rest
					}
				})
			})
			Promise.all(list ?? []).then(records => {
				this.records = records
				this.subscribers.forEach(item => item.setRecords?.([...this.records]))
				this.queue = records
					.filter(record => [STATUS.WAIT, STATUS.UPLOAD].includes(record.status))
					.map(record => record.id)
				this.getProcessQueue()
			})
		})
	}

	public static getInstance(): FileUploadManager {
		if (!FileUploadManager.instance) {
			FileUploadManager.instance = new FileUploadManager()
		}
		return FileUploadManager.instance
	}

	// 订阅状态变化
	public subscribe(item: Partial<Subscriber>) {
		this.subscribers.push(item)
		item.setRecords?.([...this.records]) // 立即发送当前状态
		return () => {
			this.subscribers = this.subscribers.filter(sub => sub !== item)
		}
	}

	// 添加新文件
	public addFiles(files: FileList | null) {
		if (!files?.length) return
		getFileListInfo(files).then(data => {
			// 文件指纹匹配直接继承上传进度并继续上传
			const recordsMerge = this.records.map(record => {
				const item = data.find(item => item.id === record.id) ?? ({} as RecordType)
				const { status, chunks } = record
				if (status === STATUS.PAUSE && chunks.every(chunk => chunk.blob.size === 0) && item.chunks?.length) {
					const list = chunks.map((chunk, index) => {
						return { ...chunk, blob: item.chunks[index].blob }
					})
					return {
						...record,
						chunks: list,
						status: STATUS.WAIT
					}
				}
				return record
			})
			// 过滤已经存在的文件
			const records = data.filter(item => !recordsMerge.some(record => record.id === item.id))
			const queue = data.map(record => record.id)
			getFileUploadInfo(records).then(data => {
				const records = [...recordsMerge, ...data]
				this.queue = _.uniq(this.queue.concat(queue))
				this.setRecords(records)
				this.getProcessQueue()
			})
		})
	}

	// 处理上传队列
	private getProcessQueue() {
		while (this.currentCount < MAX_CONCURRENT_FILE_SIZE && this.queue.length > 0) {
			const id = this.queue.shift()!
			const { status } = this.records.find(record => record.id === id)!
			if (status === STATUS.WAIT) {
				this.currentCount++
				// 更新状态为上传中
				this.setRecordById(id, { status: STATUS.UPLOAD })

				this.getUploadFile(id).finally(() => {
					this.currentCount--
					this.getProcessQueue() // 继续处理队列
				})
			}
		}
	}

	// 实际文件上传逻辑
	private async getUploadFile(id: string) {
		let index = 0
		const runnings = new Set<Promise<void>>()
		const source = axios.CancelToken.source()
		return new Promise<void>((resolve, reject) => {
			// 这里替换为真实的上传逻辑
			const next = () => {
				const {
					chunks = [],
					size = 0,
					ossKey = '',
					uploadId = '',
					status,
					cancel
				} = this.records.find(record => record.id === id) ?? {}
				// 状态不等于上传中直接跳过
				if (status !== STATUS.UPLOAD) {
					resolve()
				} else if (index === chunks.length) {
					this.setRecordById(id, { status: STATUS.DONE })
					resolve()
				} else {
					while (index < chunks.length && runnings.size < MAX_CONCURRENT_CHUNKS_SIZE) {
						const chunk = chunks[index]
						const onUploadProgress = (event: ProgressEvent) => {
							chunk.loaded = event.loaded
							const total = chunks.reduce((total, chunk) => total + chunk.loaded, 0)
							const progress = Math.min(_.round((total / size) * 100, 2), 100)
							this.setRecordById(id, { chunks, progress })
						}
						index++
						// 跳过已完成的分片
						if (chunk.done) {
							continue
						}
						const formData = new FormData()
						formData.append('ossKey', ossKey)
						formData.append('uploadId', uploadId)
						formData.append('file', chunk.blob)
						formData.append('partNumber', index.toString())
						formData.append('totalCount', chunks.length.toString())
						const promise = multipartUpload(formData, { cancelToken: source.token, onUploadProgress })
							.then(() => {
								chunk.done = true
								this.setRecordById(id, { chunks })
								runnings.delete(promise)
								next()
							})
							.catch(err => {
								if (!axios.isCancel(err)) {
									cancel?.()
									this.setRecordById(id, { chunks, status: STATUS.FAIL })
								}
								chunk.loaded = 0
								reject()
							})
							.finally(() => {
								this.setRecordById(id, { chunks })
							})
						this.setRecordById(id, { chunks })
						runnings.add(promise)
					}
				}
			}
			this.setRecordById(id, { cancel: source.cancel })
			next()
		})
	}

	// 更新记录状态
	private setRecords(records: Columns[]) {
		this.records = records
		// 通知所有订阅者
		this.subscribers.forEach(item => item.setRecords?.([...this.records]))
		this.setIDBState(records)
	}
	// 按照id更新记录
	public setRecordById(id: string, item: Partial<Omit<Columns, 'id'>>) {
		const records = this.records.map(record => {
			if (record.id === id) {
				return {
					...record,
					...item
				}
			}
			return record
		})
		// 清理已完成记录
		if (item.status === STATUS.DONE) {
			setTimeout(() => {
				const records = this.records.filter(record => record.id !== id)
				this.setRecords(records)
				// 通知所有订阅者更新状态
				this.subscribers.forEach(item => item.onUpdate?.(records))
				// 删除本地存储
				del(`${FILE_CENTER_CHUNKS_KEY}_${id}`, fileStore)
			}, 3000) // 3秒后删除完成项
		}
		this.setRecords(records)
	}
	// 按照ID暂停上传
	public setPauseById(id: string) {
		const { cancel } = this.records.find(record => record.id === id) ?? {}
		cancel?.()
		this.queue = this.queue.filter(item => item !== id)
		this.setRecordById(id, { status: STATUS.PAUSE })
		this.getProcessQueue()
	}
	// 按照ID继续上传
	public setContinueById(id: string) {
		this.queue = [id, ...this.queue]
		this.setRecordById(id, { status: STATUS.WAIT })
		this.getProcessQueue()
	}
	// 按照ID删除
	public setDeleteById(id: string) {
		const { cancel } = this.records.find(record => record.id === id) ?? {}
		const records = this.records.filter(record => record.id !== id)
		cancel?.()
		this.queue = this.queue.filter(item => item !== id)
		this.setRecords(records)
		this.getProcessQueue()
		del(`${FILE_CENTER_CHUNKS_KEY}_${id}`, fileStore)
	}
	// 保存状态到本地存储、超过50MB的文件不存储文件内容
	private setIDBState(records: Columns[]) {
		const data = records.map(record => {
			const { size, status, chunks } = record
			// 上传进度只缓存分片完整的
			const total = chunks.reduce((total, chunk) => {
				const { done, loaded } = chunk
				return total + (done ? loaded : 0)
			}, 0)
			const progress = Math.min(_.round((total / size) * 100, 2), 100)
			const list = chunks.map(chunk => {
				const { blob, ...rest } = chunk
				return rest
			})
			// 超过50MB的文件待上传&上传中状态修改为暂停
			const notStore = [STATUS.WAIT, STATUS.UPLOAD].includes(status) && size > MAX_FILE_CACHES_SIZE
			return {
				..._.omitBy(record, _.isFunction),
				status: notStore ? STATUS.PAUSE : status,
				progress,
				chunks: list
			}
		})
		// 只缓存10个文件
		const files = records
			.filter(record => record.size <= MAX_FILE_CACHES_SIZE)
			.slice(0, MAX_FILE_CACHES_COUNT)
			.map(record => {
				const { id, chunks } = record
				const files = chunks.map(chunk => chunk.blob)
				const key = `${FILE_CENTER_CHUNKS_KEY}_${id}`
				return set(key, files, fileStore)
			})
		set(FILE_CENTER_KEY, data, fileStore)
		Promise.all(files)
	}
}

export { STATUS }

export type { Columns }

export default FileUploadManager
