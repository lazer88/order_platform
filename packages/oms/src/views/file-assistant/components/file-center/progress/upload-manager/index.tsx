import { multipartUpload } from '@/api/file-assistant'
import { MAC_COUNT_SIZE, MAX_CONCURRENT_FILE_SIZE, MAX_FILE_CACHES_COUNT, MAX_FILE_CACHES_SIZE, STATUS } from './config'
import { Columns, Subscriber } from './interface'
import { getFileListInfo, getFileUploadInfo, getMaxChunkConcurrentSize } from './util'
import { createStore, del, get, set } from '@shared/deps/idb-keyval'
import axios from 'axios'
import store from '@/store'
import _ from '@shared/deps/lodash'
import { message, Modal, Space, Tag, Typography } from 'antd'
import { chunk } from 'lodash'

const { VITE_APP_NAME, VITE_APP_ENV } = import.meta.env
const fileStore = createStore('file-assistant', VITE_APP_NAME)

// ============== 全局上传管理器 (独立于组件) ==============
class FileUploadManager {
	private static instance: FileUploadManager
	private records: Columns[] = []
	private queue: string[] = []
	private currentCount = 0
	private subscribers: Partial<Subscriber>[] = []
	FILE_CENTER_KEY: string = ''
	FILE_CENTER_CHUNKS_KEY: string = ''

	private constructor() {
		const { user } = store.getState().counter
		const { rootOrgId = 0, id = 0 } = user
		this.FILE_CENTER_KEY = `${VITE_APP_ENV.toLocaleUpperCase()}_${rootOrgId}_${id}`
		this.FILE_CENTER_CHUNKS_KEY = `${VITE_APP_ENV.toLocaleUpperCase()}_${rootOrgId}_${id}`
		// 初始化时恢复本地存储的状态
		get(this.FILE_CENTER_KEY, fileStore).then((data: Columns[] | null) => {
			const list = data
				?.map(record => {
					const { id, chunks, status, ...rest } = record
					if (status === STATUS.DONE) {
						del(`${this.FILE_CENTER_CHUNKS_KEY}_${id}`, fileStore)
					} else {
						return get<Blob[]>(`${this.FILE_CENTER_CHUNKS_KEY}_${id}`, fileStore).then(files => {
							const list = chunks.map((chunk, index) => {
								return { ...chunk, blob: files?.[index] || new Blob([]) }
							})
							return {
								id,
								status: files ? status : STATUS.PAUSE,
								chunks: list,
								...rest
							}
						})
					}
				})
				.filter(Boolean) as Promise<Columns>[]
			Promise.all(list ?? []).then(records => {
				this.records = records
				this.subscribers.forEach(item => item.setRecords?.(records))
				this.queue = records.filter(record => record.status === STATUS.WAIT).map(record => record.id)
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
	public addFiles(files: FileList | null, folderId: number = 0) {
		if (!files?.length) return
		if (files.length + this.queue.length > MAC_COUNT_SIZE) {
			message.warning(`上传队列数量超过最大${MAC_COUNT_SIZE}限制`)
		} else {
			getFileListInfo(files).then(data => {
				const repeats = _.filter(data, (item, index, array) => _.findIndex(array, { id: item.id }) !== index)
				const files = _.uniqBy(data, 'id')
				if (repeats.length) {
					Modal?.warning({
						title: '提示',
						content: (
							<Space direction="vertical" size={'small'}>
								<Typography.Text type="danger">以下文件重复，将自动过滤</Typography.Text>
								<Space wrap style={{ maxWidth: 800 }}>
									{repeats.map((record, index) => (
										<Tag key={index}>{record.name}</Tag>
									))}
								</Space>
							</Space>
						)
					})
				}
				// 过滤已经存在的文件
				const list = this.records.filter(record => files.some(item => item.id === record.id))
				const records = files.filter(item => !this.records.some(record => record.id === item.id))
				const queue = files.map(record => record.id)
				if (list.length) {
					Modal?.warning({
						title: '提示',
						content: (
							<Space direction="vertical" size={'small'}>
								<Typography.Text type="danger">以下文件已存在上传队列中，将自动过滤</Typography.Text>
								<Space wrap style={{ maxWidth: 800 }}>
									{list.map((record, index) => (
										<Tag key={index}>{record.name}</Tag>
									))}
								</Space>
							</Space>
						)
					})
				}
				getFileUploadInfo(records, folderId).then(data => {
					const records = [...this.records, ...data]
					this.queue = _.uniq(this.queue.concat(queue))
					this.setRecords(records, true)
					this.getProcessQueue()
				})
			})
		}
	}

	// 处理上传队列
	private getProcessQueue() {
		while (this.currentCount < MAX_CONCURRENT_FILE_SIZE && this.queue.length > 0) {
			const id = this.queue.shift()!
			const { status, chunks } = this.records.find(record => record.id === id)!
			if (status === STATUS.WAIT && chunks.every(chunk => chunk.blob.size > 0)) {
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
		const MAX_CONCURRENT_CHUNKS_SIZE = getMaxChunkConcurrentSize(this.records.length)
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
							// 所有分片都已完成更新状态为完成
							if (chunks.every(item => item.done)) {
								this.setRecordById(id, { status: STATUS.DONE })
								this.subscribers.forEach(item => item.onUpdate?.())
								resolve()
							}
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
								const { progress } = this.records.find(record => record.id === id) ?? {}
								if (progress === 100) {
									this.setRecordById(id, { status: STATUS.DONE })
									this.subscribers.forEach(item => item.onUpdate?.())
									resolve()
								} else {
									next()
								}
								chunk.done = true
								runnings.delete(promise)
							})
							.catch(err => {
								if (err?.response?.data?.code === 'G1431') {
									chunk.loaded = chunk.blob.size
									const total = chunks.reduce((total, chunk) => total + chunk.loaded, 0)
									const progress = Math.min(_.round((total / size) * 100, 2), 100)
									if (progress === 100) {
										this.setRecordById(id, { status: STATUS.DONE })
										this.subscribers.forEach(item => item.onUpdate?.())
										resolve()
									} else {
										next()
									}
									chunk.done = true
									runnings.delete(promise)
								} else {
									if (!axios.isCancel(err)) {
										cancel?.()
										this.setRecordById(id, { chunks, status: STATUS.FAIL })
									}
									chunk.loaded = 0
									reject()
								}
							})
							.finally(() => this.setRecordById(id, { chunks }))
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
	private setRecords(records: Columns[], queueUpdate: boolean = false) {
		this.records = records
		// 通知所有订阅者
		this.subscribers.forEach(item => item.setRecords?.(records))
		this.setIDBState(records, queueUpdate)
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
				// 删除本地存储
				del(`${this.FILE_CENTER_CHUNKS_KEY}_${id}`, fileStore)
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
		del(`${this.FILE_CENTER_CHUNKS_KEY}_${id}`, fileStore)
	}
	// 保存状态到本地存储、超过50MB的文件不存储文件内容
	private setIDBState(records: Columns[], queueUpdate: boolean = false) {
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
			const NO_CATCH = [STATUS.WAIT, STATUS.UPLOAD].includes(status) && size > MAX_FILE_CACHES_SIZE
			return {
				..._.omitBy(record, _.isFunction),
				status: NO_CATCH ? STATUS.PAUSE : status === STATUS.UPLOAD ? STATUS.WAIT : status,
				// progress,
				chunks: list
			}
		})
		if (queueUpdate) {
			// 只缓存10个文件
			const files = records
				.filter(record => record.size <= MAX_FILE_CACHES_SIZE)
				.slice(0, MAX_FILE_CACHES_COUNT)
				.map(record => {
					const { id, chunks } = record
					const files = chunks.map(chunk => chunk.blob)
					const key = `${this.FILE_CENTER_CHUNKS_KEY}_${id}`
					return set(key, files, fileStore)
				})
			Promise.all(files)
		}
		set(this.FILE_CENTER_KEY, data, fileStore)
	}
}

export { STATUS }

export type { Columns }

export default FileUploadManager
