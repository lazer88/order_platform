import axios, { CancelToken } from '@shared/deps/axios'
import { multipartUpload } from '@/api/file-assistant'
import { CHANNEL, MAX_CONCURRENT_FILE_SIZE, SHARED_WORKER_ACTION, STATUS } from './config'
import { SharedWorkerEvent, Subscriber } from './interface'
import { getFileMap, getMaxChunkConcurrentSize, getTransfer } from './util'
import { OssChunkUpload } from '../../interface'
import { ACTION, FileStateManager, FileStorageManager } from '@/views/file-assistant'
import { getState } from '@/store'
import SharedWorker from '../../../../shared-worker?sharedworker'
import CryptoJS from 'crypto-js'
import pkg from '@/../package.json'
import _ from '@shared/deps/lodash'

// ============== 全局上传管理器 (独立于组件) ==============
class FileUploadManager {
	private static instance: FileUploadManager
	private records: Partial<OssChunkUpload>[] = []
	private queue: string[] = []
	private runnings: Set<string> = new Set()
	private globalQueueCount = 0
	private subscribers: Partial<Subscriber>[] = []
	private storage = new FileStorageManager(ACTION.UPLOAD)
	private store = new FileStateManager(ACTION.UPLOAD)
	private channel: BroadcastChannel
	private senderId = CryptoJS.lib.WordArray.random(16).toString()
	private processedIds: Set<string> = new Set()
	private worker = new SharedWorker()

	private constructor() {
		const { APP_ENV } = getState().counter
		this.channel = new BroadcastChannel(`${pkg.name}-${APP_ENV}-${ACTION.UPLOAD}`)
		this.init()
		// 初始化时恢复本地存储的状态
		this.store.getAll<Partial<OssChunkUpload>>().then(data => {
			const { WAIT, UPLOAD, PAUSE } = STATUS
			const records = data.map(async record => {
				const { id = '', status = STATUS.WAIT, progress } = record
				const handle = await this.storage.get(id)
				const fileMap = await getFileMap(handle)
				const cache = fileMap.size > 0
				if (status === STATUS.DONE) {
					this.setRemoveById(id)
				}
				return {
					...record,
					status: [WAIT, UPLOAD].includes(status) && !cache ? PAUSE : status,
					progress: cache ? progress : 0,
					fileMap
				}
			})
			Promise.all(records).then(records => {
				this.records = records.filter(item => item.status !== STATUS.DONE)
				this.queue = this.records
					.filter(({ status = WAIT }) => [WAIT, UPLOAD].includes(status))
					.map(({ id = '' }) => id)
				this.subscribers.forEach(item => item.onChange?.(this.records))
				this.setRecords(this.records)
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

	private init() {
		const CHANNEL_HANDLERS: Record<CHANNEL, (data: any) => void> = {
			[CHANNEL.INIT]: () => this.cancel(),
			[CHANNEL.PAUSE]: data => this.setPauseById(data),
			[CHANNEL.RESUME]: data => this.setResumeById(data),
			[CHANNEL.REMOVE]: data => this.setRemoveById(data),
			[CHANNEL.COMPLETE]: () => this.subscribers.forEach(item => item.onComplete?.()),
			[CHANNEL.QUEUE]: data => (this.globalQueueCount = data)
		}
		const SHARED_WORKER_HANDLERS: Record<SHARED_WORKER_ACTION, (data: any) => void> = {
			[SHARED_WORKER_ACTION.CREATE]: data => this.create(data),
			[SHARED_WORKER_ACTION.UPDATE]: data => {
				this.records = data
				this.subscribers.forEach(item => {
					item.onChange?.(data)
					item.onQueueChange?.(data.map(({ id = '' }) => id))
					item.onUploadCountChange?.(data.length)
				})
			}
		}
		this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.INIT, senderId: this.senderId })
		this.channel.onmessage = (event: MessageEvent<{ id: string; type: CHANNEL; senderId: string; data: any }>) => {
			const { id, type, senderId, data } = event.data
			// 过滤掉重复或自己的消息
			if (this.processedIds.has(id) || senderId !== this.senderId) return
			this.processedIds.add(id)
			CHANNEL_HANDLERS[type]?.(data)
		}
		this.worker.port.onmessage = (event: MessageEvent<SharedWorkerEvent>) => {
			const { id, type, senderId, data } = event.data
			// 过滤掉重复或自己的消息
			if (this.processedIds.has(id) || senderId !== this.senderId) return
			this.processedIds.add(id)

			const records = data.map(item => {
				const { fileMap: _fileMap = new Map<number, ArrayBuffer>() } = item
				const fileMap = new Map<number, Blob>()
				for (const [key, value] of _fileMap) {
					fileMap.set(key, new Blob([value]))
				}
				return { ...item, fileMap }
			})
			SHARED_WORKER_HANDLERS[type]?.(records)
		}
		this.worker.port.start()
	}

	private cancel() {
		this.queue = []
		this.records.filter(record => record.status === STATUS.UPLOAD).forEach(record => record.cancel?.())
		this.runnings.clear()
	}

	private getMsgId() {
		return CryptoJS.lib.WordArray.random(16).toString()
	}

	// 订阅状态变化
	public subscribe(item: Partial<Subscriber>) {
		this.subscribers.push(item)
		item.onChange?.(this.records) // 立即发送当前状态
		return () => {
			this.subscribers = this.subscribers.filter(sub => sub !== item)
		}
	}

	// 添加新文件
	public create(data: Partial<OssChunkUpload>[]) {
		// 运行中任务为零且存在存在上传任务时表示任务不在当前页面运行、通知订阅者取消，在当前页面继续运行
		if (this.runnings.size || this.globalQueueCount === 0) {
			// 将文件信息存储到本地
			const list = data.map(({ id = '', fileMap }) => this.storage.set(id, fileMap))
			Promise.all(list).then(() => {
				const records = [...this.records, ...data]
				const queue = data.map(({ id = '' }) => id)
				this.queue = _.uniq(this.queue.concat(queue))
				this.store.table(data)
				this.setRecords(records)
				this.getProcessQueue()
			})
		} else {
			getTransfer(data).then(({ data, transfer }) => {
				this.worker.port.postMessage(
					{ id: this.getMsgId(), type: SHARED_WORKER_ACTION.CREATE, senderId: this.senderId, data },
					transfer
				)
			})
		}
	}

	// 处理上传队列
	private getProcessQueue() {
		while (this.runnings.size < MAX_CONCURRENT_FILE_SIZE && this.queue.length > 0) {
			const id = this.queue.shift()!
			const { status = STATUS.WAIT, progress = 0 } = this.records.find(record => record.id === id)!
			if ([STATUS.WAIT, STATUS.UPLOAD].includes(status) && progress < 100) {
				this.runnings.add(id)
				this.globalQueueCount = this.runnings.size
				this.channel.postMessage({
					id: this.getMsgId(),
					type: CHANNEL.QUEUE,
					senderId: this.senderId,
					data: this.globalQueueCount
				})
				// 更新状态为上传中
				this.setRecordById(id, { status: STATUS.UPLOAD })
				this.getFileChunkUploadById(id).finally(() => {
					this.runnings.delete(id)
					this.globalQueueCount = this.runnings.size
					this.channel.postMessage({
						id: this.getMsgId(),
						type: CHANNEL.QUEUE,
						senderId: this.senderId,
						data: this.globalQueueCount
					})
					this.getProcessQueue() // 继续处理队列
				})
			}
		}
	}

	// 实际文件上传逻辑
	private async getFileChunkUploadById(id: string) {
		let index = 0
		const { status, chunks } = this.records.find(record => record.id === id)!
		const runnings = new Set<Promise<void>>()
		const source = axios.CancelToken.source()
		const { WAIT, UPLOAD } = STATUS
		const pendingUploadSize = this.records.filter(({ status = WAIT }) => [WAIT, UPLOAD].includes(status)).length
		const MAX_CONCURRENT_CHUNKS_SIZE = getMaxChunkConcurrentSize(pendingUploadSize)
		return new Promise<void>((resolve, reject) => {
			// 这里替换为真实的上传逻辑
			const loop = () => {
				// 状态不等于上传中直接跳过
				if (status !== UPLOAD) {
					resolve()
				} else if (chunks?.size) {
					while (index < chunks.size && runnings.size < MAX_CONCURRENT_CHUNKS_SIZE) {
						index++
						// 跳过已完成的分片
						if (chunks.get(index - 1)?.done) {
							continue
						}

						const promise = this.getChunkUploadHandleById(id, index - 1, source.token)
							.then(index => (index < chunks.size ? loop() : void 0))
							.catch(reject)
							.finally(() => runnings.delete(promise))

						this.setRecordById(id, { chunks })
						runnings.add(promise)
					}
				}
			}
			this.setRecordById(id, { cancel: source.cancel })
			loop()
		})
	}

	// 根据id和分片索引获取分片上传处理函数
	private getChunkUploadHandleById(id: string, index: number, cancelToken: CancelToken) {
		return new Promise<number>((resolve, reject) => {
			const {
				ossKey = '',
				uploadId = '',
				size = 0,
				chunks = new Map<number, { loaded: number; done: boolean }>(),
				fileMap = new Map<number, Blob>(),
				cancel
			} = this.records.find(record => record.id === id)!
			const chunk = chunks.get(index)!
			const file = fileMap?.get(index)!
			const formData = new FormData()

			const onProgress = (event: ProgressEvent) => {
				chunk.loaded = event.loaded
				const total = Array.from(chunks).reduce((total, [, chunk]) => total + chunk.loaded, 0)
				const progress = Math.min(_.round((total / size) * 100, 2), 100)
				this.setRecordById(id, { chunks, progress })
			}

			const onUploadProgress = _.throttle(onProgress, 1000)

			const onUploadSuccessHandle = async () => {
				const handle = await this.storage.create(id)
				if (handle) {
					handle.removeEntry(index.toString())
				}
				chunk.done = true
				this.setRecordById(id, { chunks })
				resolve(index)
			}

			formData.append('ossKey', ossKey)
			formData.append('uploadId', uploadId)
			formData.append('file', file)
			formData.append('partNumber', (index + 1).toString())
			formData.append('totalCount', chunks.size.toString())

			multipartUpload(formData, { cancelToken, onUploadProgress })
				.then(onUploadSuccessHandle)
				.catch(err => {
					if (err?.response?.data?.code === 'G1431') {
						chunk.loaded = file.size
						onUploadSuccessHandle()
					} else {
						if (!axios.isCancel(err)) {
							cancel?.()
							this.setRecordById(id, { chunks, status: STATUS.FAIL })
						}
						chunk.loaded = 0
						reject()
					}
				})
		})
	}

	// 更新记录状态
	private setRecords(records: Partial<OssChunkUpload>[]) {
		this.records = records
		// 通知所有订阅者
		this.subscribers.forEach(item => {
			const { onChange, onQueueChange, onUploadCountChange } = item
			onChange?.(this.records)
			onQueueChange?.(this.records.map(({ id = '' }) => id))
			onUploadCountChange?.(this.records.length)
		})
		this.synchronize(this.records)
	}

	// 同步给其他页签、过滤无法克隆的数据
	private synchronize(records: Partial<OssChunkUpload>[]) {
		const data = records.map(record => {
			const { cancel, ...rest } = record
			return rest
		})
		getTransfer(data).then(({ data, transfer }) => {
			this.worker.port.postMessage(
				{ id: this.getMsgId(), type: SHARED_WORKER_ACTION.UPDATE, senderId: this.senderId, data },
				transfer
			)
		})
	}

	// 按照id更新记录
	public setRecordById(id: string, data: Partial<OssChunkUpload>) {
		const { status } = this.records.find(record => record.id === id)!
		const { chunks } = data
		// 清理已完成记录
		if (status !== STATUS.DONE && chunks?.size && Array.from(chunks)?.every(([, { done }]) => done)) {
			data.status = STATUS.DONE
			this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.COMPLETE, senderId: this.senderId })
			this.subscribers.forEach(item => item.onComplete?.())
			setTimeout(() => this.setRemoveById(id), 3000) // 3秒后删除完成项
		}
		this.records = this.records.map(record => (record.id === id ? { ...record, ...data } : record))
		this.setStoreById(id)
		this.setRecords(this.records)
	}
	// 按照ID暂停上传
	public setPauseById(id: string) {
		if (this.runnings.has(id)) {
			this.queue = this.queue.filter(item => item !== id)
			this.records.find(record => record.id === id)?.cancel?.()
			this.setRecordById(id, { status: STATUS.PAUSE })
			this.getProcessQueue()
		} else {
			this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.PAUSE, senderId: this.senderId, data: id })
		}
	}
	// 按照ID继续上传
	public setResumeById(id: string) {
		if (this.runnings.size || this.globalQueueCount === 0) {
			this.queue.push(id)
			this.setRecordById(id, { status: STATUS.WAIT })
			this.getProcessQueue()
		} else {
			this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.RESUME, senderId: this.senderId, data: id })
		}
	}
	// 按照ID删除
	public setRemoveById(id: string) {
		if (this.runnings.size || this.globalQueueCount === 0) {
			this.records.find(record => record.id === id)?.cancel?.()
			this.records = this.records.filter(record => record.id !== id)
			this.store.remove(id)
			this.storage.remove(id)
			this.setRecords(this.records)
		} else {
			this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.REMOVE, senderId: this.senderId, data: id })
		}
	}

	// 保存状态到本地存储
	private setStoreById(id: string) {
		const { size = 0, chunks = [], fileMap, cancel, ...rest } = this.records.find(record => record.id === id)!
		// 上传进度只缓存分片完整的
		const total = Array.from(chunks).reduce((total, [, chunk]) => {
			const { done, loaded } = chunk
			return total + (done ? loaded : 0)
		}, 0)
		const progress = Math.min(_.round((total / size) * 100, 2), 100)
		this.store.set(id, {
			...rest,
			size,
			progress,
			chunks
		})
	}
}

export { STATUS }

export default FileUploadManager
