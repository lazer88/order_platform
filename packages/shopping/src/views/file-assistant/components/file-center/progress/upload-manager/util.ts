import { Columns, RecordType } from './interface'
import { initiateMultipartUpload } from '@/api/file-assistant'
import { CHUNK_SIZE, MAX_CONCURRENT_CHUNKS_SIZE, MIN_CONCURRENT_CHUNKS_SIZE, STATUS } from './config'
import CryptoJS from 'crypto-js'
import _ from '@shared/deps/lodash'

// 创建分片
const getChunks = (file: File) => {
	const chunks = []
	const totalChunks = Math.ceil(file.size / CHUNK_SIZE)
	for (let i = 0; i < totalChunks; i++) {
		const start = i * CHUNK_SIZE
		const end = Math.min(start + CHUNK_SIZE, file.size)
		const blob = file.slice(start, end)
		const chunk = {
			done: false,
			loaded: 0,
			blob
		}
		chunks.push(chunk)
	}
	return chunks
}

const getFileFingerprint = async (file: File): Promise<string> => {
	// 空文件特殊处理
	if (file.size === 0) {
		return hashBuffer(new ArrayBuffer(0))
	}

	// 小文件全量计算
	if (file.size <= 2 * 1024 * 1024) {
		// <2MB
		return hashBuffer(await file.arrayBuffer())
	}

	// 大文件安全采样（避免中间定位）
	return hashLargeFile(file)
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

// 解析文件
const getFileListInfo = (files: FileList | null): Promise<RecordType[]> => {
	const list = Array.from(files ?? []).map(async file => {
		const { name, size } = file
		const id = await getFileFingerprint(file)
		const chunks = getChunks(file)
		return {
			id,
			name,
			size,
			status: STATUS.WAIT,
			progress: 0,
			chunks
		}
	})
	return Promise.all(list)
}

// 获取上传参数
const getFileUploadInfo = (records: RecordType[], folderId: number = 0): Promise<Columns[]> => {
	const list = records.map(async record => {
		const formData = new FormData()
		const { id, name, size, chunks } = record
		formData.append('fileName', name)
		formData.append('folderId', folderId.toString())

		const { data } = await initiateMultipartUpload(formData)
		const { ossKey, uploadId } = data ?? {}
		return {
			id,
			name,
			size,
			chunks,
			progress: 0,
			status: STATUS.WAIT,
			index: 0,
			ossKey,
			uploadId
		}
	})
	return Promise.all(list)
}

const getMaxChunkConcurrentSize = (length: number) => {
	const max = Math.max(MAX_CONCURRENT_CHUNKS_SIZE / length, MIN_CONCURRENT_CHUNKS_SIZE)
	return Math.min(max, MAX_CONCURRENT_CHUNKS_SIZE)
}

export { getChunks, getFileFingerprint, getFileListInfo, getFileUploadInfo, getMaxChunkConcurrentSize }
