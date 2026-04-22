import _ from 'lodash'
import { CHUNK_SIZE, STATUS } from './config'
import { initiateMultipartUpload } from '@/api/file-assistant'
import { OssChunkUpload } from './interface'
import CryptoJS from 'crypto-js'

const formatFileSize = (bytes: number = 0, decimals = 2) => {
	if (bytes === 0) return '0 Bytes'
	const k = 1024
	const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
	const i = Math.floor(Math.log(bytes) / Math.log(k))
	return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`
}

// 全量哈希计算
const hashBuffer = (buffer: ArrayBuffer): string => {
	// 将 ArrayBuffer 转换为 WordArray
	const wordArray = CryptoJS.lib.WordArray.create(buffer as any)
	// 计算 SHA-256 哈希
	const hash = CryptoJS.SHA256(wordArray)
	// 转换为十六进制字符串
	return hash.toString(CryptoJS.enc.Hex)
}

// 大文件高效采样
const hashLargeFile = async (file: File): Promise<string> => {
	const chunkSize = 64 * 1024 // 64KB块
	const samplePoints = [
		0, // 头部
		file.size / 4,
		file.size / 2,
		(3 * file.size) / 4,
		file.size - 1 // 尾部
	]

	// 顺序读取避免随机定位
	const chunks = []
	for (const position of samplePoints) {
		const start = Math.max(0, position - chunkSize / 2)
		const end = Math.min(file.size, start + chunkSize)
		chunks.push(file.slice(start, end))
	}

	// 二进制拼接（非文本！）
	const fullBuffer = await concatenateBuffers(await Promise.all(chunks.map(chunk => chunk.arrayBuffer())))

	return hashBuffer(fullBuffer)
}

// 二进制拼接器
const concatenateBuffers = async (buffers: ArrayBuffer[]): Promise<ArrayBuffer> => {
	const total = buffers.reduce((sum, buf) => sum + buf.byteLength, 0)
	const result = new Uint8Array(total)
	let offset = 0

	for (const buf of buffers) {
		result.set(new Uint8Array(buf), offset)
		offset += buf.byteLength
	}
	return result.buffer
}

const getFileFingerprint = async (file: File): Promise<string> => {
	// 空文件特殊处理
	if (file.size === 0) {
		return hashBuffer(new ArrayBuffer(0))
	}

	// 小文件全量计算
	if (file.size <= 2 * 1024 * 1024) {
		// <=2MB
		return hashBuffer(await file.arrayBuffer())
	}

	// 大文件安全采样（避免中间定位）
	return hashLargeFile(file)
}

// 创建分片
const getChunks = (file: File) => {
	const chunks = new Map<number, { loaded: number; done: boolean; key: number }>()
	const total = Math.ceil(file.size / CHUNK_SIZE)
	for (let i = 0; i < total; i++) {
		chunks.set(i, { loaded: 0, done: false, key: i })
	}
	return chunks
}

// 创建文件
const getFileMap = (file: File = new File([], '')): Map<number, Blob> => {
	const { size } = file
	const fileMap = new Map<number, Blob>()
	const total = Math.ceil(size / CHUNK_SIZE)
	for (let i = 0; i < total; i++) {
		const start = i * CHUNK_SIZE
		const end = Math.min(start + CHUNK_SIZE, size)
		const blob = file.slice(start, end)
		fileMap.set(i, blob)
	}
	return fileMap
}

const getOssUploadInfo = async (folderId: number, name: string) => {
	const formData = new FormData()
	formData.append('fileName', name)
	formData.append('folderId', folderId.toString())
	const { data } = await initiateMultipartUpload<Partial<{ ossKey: string; uploadId: string }>>(formData)
	return data
}

const getFileSelect = async () => {
	if ('showOpenFilePicker' in window) {
		const fileSystemFileHandle = await showOpenFilePicker({ multiple: true })
		const files = await Promise.all(fileSystemFileHandle.map(handle => handle.getFile()))
		return files
	} else {
		const input = document.createElement('input')
		input.type = 'file'
		input.multiple = true
		input.click()
		return await new Promise<File[]>((resolve, reject) => {
			input.onchange = () => {
				const files = Array.from(input.files || [])
				resolve(files)
			}
		})
	}
}

const getFileUploadInfo = async (): Promise<Partial<OssChunkUpload>[]> => {
	const files = await getFileSelect()
	const records = files.map(async file => {
		const { name, size } = file
		const id = await getFileFingerprint(file)
		const chunks = getChunks(file)
		const fileMap = getFileMap(file)
		return {
			id,
			name,
			size,
			chunks,
			fileMap,
			progress: 0,
			status: STATUS.WAIT
		}
	})
	return Promise.all(records)
}

const getFileRepeat = (records: Partial<OssChunkUpload>[], queue: string[]) => {
	const repeat: string[] = []
	const retain: string[] = []
	for (const { id = '', name = '' } of records) {
		if (queue.includes(id) || retain.includes(id)) {
			repeat.push(name)
		} else {
			retain.push(id)
		}
	}
	return repeat
}

export { formatFileSize, getFileFingerprint, getFileMap, getOssUploadInfo, getFileUploadInfo, getFileRepeat }
