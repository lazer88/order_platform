import axios, { CancelToken } from '@shared/deps/axios'
import { message } from '@shared/deps/antd'
import { ChannelEvent, Chunk, Columns, FileOssProps, Subscriber } from './interface'
import { getStore } from './util'
import { CHANNEL, MAX_CONCURRENT_SIZE, STATUS } from './config'
import { getMaxChunkConcurrentSize } from '../../upload/progress/upload-manager/util'
import { getFileExtension } from '@/utils'
import { getType } from '@shared/deps/mime-lite'
import { FileStateManager, FileStorageManager, ACTION } from '@/views/file-assistant'
import { getState } from '@/store'
import CryptoJS from 'crypto-js'
import pkg from '@/../package.json'
import _ from 'lodash'

// ============== 全局上传管理器 (独立于组件) ==============
class FileDownloadManager {
	private static instance: FileDownloadManager
	private records: Partial<Columns>[] = []
	private queue: string[] = []
	private runnings: Set<string> = new Set()
	private globalQueueCount = 0
	private subscribers: Partial<Subscriber>[] = []
	private store = new FileStateManager(ACTION.DOWNLOAD)
	private storage = new FileStorageManager(ACTION.DOWNLOAD)
	private channel: BroadcastChannel
	private senderId = CryptoJS.lib.WordArray.random(16).toString()
	private processedIds: Set<string> = new Set()

	private constructor() {
		const { APP_ENV } = getState().counter
		this.channel = new BroadcastChannel(`${pkg.name}-${APP_ENV}-${ACTION.DOWNLOAD}`)
		this.init()
		this.store.getAll<Partial<Columns>>().then(data => {
			const { WAIT, DOWNLOAD } = STATUS
			const records = data.map(record => {
				return new Promise<Partial<Columns>>(async resolve => {
					const { id = '', status: _status = WAIT, chunks = new Map<number, Chunk>() } = record
					const dir = await this.storage.get(id)
					if (dir) {
						const buffers = new Map<number, ArrayBuffer>()
						for (const [key, { done }] of chunks) {
							if (done) {
								const fileHandle = await dir.getFileHandle(key.toString())
								const file = await fileHandle.getFile()
								buffers.set(key, await file.arrayBuffer())
							}
						}
						resolve({ ...record, buffers })
					} else {
						const status = _status === DOWNLOAD ? WAIT : _status
						for (const [key, chunk] of chunks) {
							chunks.set(key, { ...chunk, done: false, loaded: 0 })
						}
						resolve({ ...record, progress: 0, status, chunks })
					}
					if (_status === STATUS.DONE) {
						this.getRemoveById(id)
					}
				})
			})
			Promise.all(records).then(data => {
				this.records = data.filter(item => item.status !== STATUS.DONE)
				this.queue = this.records
					.filter(({ status = WAIT }) => [WAIT, DOWNLOAD].includes(status))
					.map(({ id = '' }) => id)
				this.setRecords(this.records)
				this.getProcessQueue()
				this.subscribers.forEach(sub => sub.onChange?.(this.records))
			})
		})
	}

	public static getInstance(): FileDownloadManager {
		if (!FileDownloadManager.instance) {
			FileDownloadManager.instance = new FileDownloadManager()
		}
		return FileDownloadManager.instance
	}

	private init() {
		// 避免订阅方大于1时循环调用
		const CHANNEL_HANDLERS: Record<CHANNEL, (data: any) => void> = {
			[CHANNEL.CANCEL]: () => this.cancel(),
			[CHANNEL.CREATE]: data => this.create(data),
			[CHANNEL.PAUSE]: data => this.getPauseById(data),
			[CHANNEL.RESUME]: data => this.getResumeById(data),
			[CHANNEL.REMOVE]: data => this.getRemoveById(data),
			[CHANNEL.UPDATE]: data => {
				this.records = data
				this.subscribers.forEach(item => {
					item.onChange?.(data)
					item.onDownloadCountChange?.(data.length)
				})
			},
			[CHANNEL.QUEUE]: data => (this.globalQueueCount = data)
		}
		this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.CANCEL, senderId: this.senderId })
		this.channel.onmessage = (event: MessageEvent<ChannelEvent>) => {
			const { id, type, senderId, data } = event.data
			if (this.processedIds.has(id) || senderId === this.senderId) return
			this.processedIds.add(id)
			CHANNEL_HANDLERS[type]?.(data)
		}
	}

	private cancel() {
		this.queue = []
		this.records.filter(record => record.status === STATUS.DOWNLOAD).forEach(record => record.cancel?.())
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

	// 添加下载任务
	public create(files: Partial<FileOssProps>[]) {
		if (this.runnings.size || this.globalQueueCount === 0) {
			getStore(files).then(data => {
				const ids = this.records.map(({ id = '' }) => id)
				const records = _.unionBy(data, 'id').filter(({ id = '' }) => !ids.includes(id))
				const repeat = data.length - records.length
				if (repeat) {
					message.warning(`已忽略 ${repeat} 个存在的下载任务`)
				}
				if (records.length) {
					this.records = [...this.records, ...records]
					this.queue = _.uniq(this.queue.concat(data.map(({ id = '' }) => id)))
					this.store.table(records)
					this.setRecords(this.records)
					this.getProcessQueue()
				}
			})
		} else {
			this.channel.postMessage({
				id: this.getMsgId(),
				type: CHANNEL.CREATE,
				senderId: this.senderId,
				data: files
			})
		}
	}

	// 更新下载任务
	private setRecords(records: Partial<Columns>[]) {
		this.records = records
		this.subscribers.forEach(sub => sub.onChange?.(records))
		this.subscribers.forEach(item => item.onDownloadCountChange?.(this.records.length))
		this.synchronize(this.records)
	}

	// 同步给其他页签、过滤无法克隆的数据
	private synchronize(records: Partial<Columns>[]) {
		const data = records.map(record => {
			const { cancel, buffers, ...rest } = record
			return rest
		})
		this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.UPDATE, senderId: this.senderId, data })
	}

	// 处理下载任务
	private getProcessQueue() {
		while (this.runnings.size < MAX_CONCURRENT_SIZE && this.queue.length > 0) {
			const id = this.queue.shift()!
			const { status = STATUS.WAIT, progress = 0 } = this.records.find(record => record.id === id)!
			if ([STATUS.WAIT, STATUS.DOWNLOAD].includes(status) && progress < 100) {
				this.runnings.add(id)
				this.globalQueueCount = this.runnings.size
				this.channel.postMessage({
					id: this.getMsgId(),
					type: CHANNEL.QUEUE,
					senderId: this.senderId,
					data: this.globalQueueCount
				})
				// 更新状态为上传中
				this.setRecordById(id, { status: STATUS.DOWNLOAD })
				this.getFileChunkDownloadById(id).finally(() => {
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

	private getFileChunkDownloadById(id: string) {
		let index = 0
		const record = this.records.find(record => record.id === id)!
		const { status, chunks = new Map<number, Chunk>() } = record
		const runnings = new Set<Promise<void>>()
		const source = axios.CancelToken.source()
		const { WAIT, DOWNLOAD } = STATUS
		const pendingUploadSize = this.records.filter(({ status = WAIT }) => [WAIT, DOWNLOAD].includes(status)).length
		const MAX_CONCURRENT_CHUNKS_SIZE = getMaxChunkConcurrentSize(pendingUploadSize)
		return new Promise<void>((resolve, reject) => {
			const loop = async () => {
				// 状态不等于下载中直接跳过
				if (status !== STATUS.DOWNLOAD) {
					resolve()
				} else {
					while (index < chunks.size && runnings.size < MAX_CONCURRENT_CHUNKS_SIZE) {
						index++
						// 如果已经下载完成则跳过
						if (chunks.get(index - 1)?.done) {
							continue
						}
						const promise = this.getChunkDownloadHandleById(id, index - 1, source.token)
							.then(index => (index < chunks.size ? loop() : void 0))
							.catch(reject)
							.finally(() => runnings.delete(promise))
						runnings.add(promise)
					}
				}
			}
			loop()
			this.setRecordById(id, { cancel: source.cancel })
		})
	}

	// 根据id和分片索引获取分片下载处理函数
	private getChunkDownloadHandleById(id: string, index: number, cancelToken: CancelToken) {
		const record = this.records.find(record => record.id === id)!
		const { url = '', chunks = new Map(), size = 0, buffers = new Map(), cancel } = record
		const chunk = chunks?.get(index)!
		const [start, end] = chunk.position
		return new Promise<number>((resolve, reject) => {
			const onProgress = (event: ProgressEvent) => {
				chunk.loaded = event.loaded
				const total = Array.from(chunks).reduce((total, [, { loaded }]) => total + loaded, 0)
				const progress = Math.min(_.round((total / size) * 100, 2), 100)
				this.setRecordById(id, { chunks, progress })
			}

			const onDownloadProgress = _.throttle(onProgress, 1000)

			const getChunkSaveHandle = async (data: ArrayBuffer) => {
				const handle = await this.storage.create(id)
				if (handle) {
					const fileHandle = await handle.getFileHandle(index.toString(), { create: true })
					const writable = await fileHandle.createWritable()
					await writable?.write(data)
					await writable?.close()
				}
			}

			axios
				.get(url, {
					headers: { Range: `bytes=${start}-${end}` },
					responseType: 'arraybuffer',
					cancelToken,
					onDownloadProgress
				})
				.then(({ data }) => {
					chunk.done = true
					buffers.set(index, data)
					this.setRecordById(id, { chunks, buffers })
					getChunkSaveHandle(data)
					resolve(index)
				})
				.catch(err => {
					chunk.loaded = 0
					if (!axios.isCancel(err)) {
						cancel?.()
						this.setRecordById(id, { chunks, status: STATUS.FAIL })
					}
					reject()
				})
		})
	}

	// 根据id更新记录
	public setRecordById(id: string, data: Partial<Columns>) {
		const { status } = this.records.find(record => record.id === id)!
		const { chunks } = data
		// 清理已完成记录
		if (status !== STATUS.DONE && chunks?.size && Array.from(chunks)?.every(([, { done }]) => done)) {
			data.status = STATUS.DONE
			this.getFileSaveById(id)
			setTimeout(() => this.getRemoveById(id), 3000) // 3秒后删除完成项
		}
		this.records = this.records.map(record => (record.id === id ? { ...record, ...data } : record))
		this.setStoreById(id)
		this.setRecords(this.records)
	}

	// 根据id存储
	private setStoreById(id: string) {
		const { buffers, cancel, ...rest } = this.records.find(record => record.id === id)!
		this.store.set(id, rest)
	}

	// 根据id暂停下载任务
	public getPauseById(id: string) {
		if (this.runnings.has(id)) {
			this.records.find(record => record.id === id)?.cancel?.()
			this.setRecordById(id, { status: STATUS.PAUSE })
		} else {
			this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.PAUSE, senderId: this.senderId, data: id })
		}
	}

	// 根据id恢复下载任务
	public getResumeById(id: string) {
		if (this.runnings.size || this.globalQueueCount === 0) {
			this.queue.push(id)
			this.setRecordById(id, { status: STATUS.WAIT })
			this.getProcessQueue()
		} else {
			this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.RESUME, senderId: this.senderId, data: id })
		}
	}

	// 根据id移除记录
	public getRemoveById(id: string) {
		if (this.runnings.size || this.globalQueueCount === 0) {
			this.records.find(record => record.id === id)?.cancel?.()
			this.records = this.records.filter(record => record.id !== id)
			this.setRecords(this.records)
			this.store.remove(id)
			this.storage.remove(id)
		} else {
			this.channel.postMessage({ id: this.getMsgId(), type: CHANNEL.REMOVE, senderId: this.senderId, data: id })
		}
	}

	// 保存文件
	private getFileSaveById(id: string) {
		const {
			name = Date.now().toString(16),
			url = '',
			buffers = new Map<number, ArrayBuffer>()
		} = this.records.find(record => record.id === id)!
		const extension = getFileExtension(url).toLocaleLowerCase()
		const type = getType(extension) as string
		const list = Array.from(buffers.entries())
			.sort(([a], [b]) => a - b)
			.map(([key, buffer]) => buffer)
		const blob = new Blob(list, { type })
		const a = document.createElement('a')
		a.href = URL.createObjectURL(blob)
		a.download = name
		a.click()
		URL.revokeObjectURL(a.href)
	}
}

export default FileDownloadManager
