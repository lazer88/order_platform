import { Chunk, Columns, FileOssProps } from './interface'
import { CHUNK_SIZE, STATUS } from './config'
import CryptoJS from 'crypto-js'

// 获取文件大小
const getFileTotal = async (file: Partial<FileOssProps>) => {
	const { ossUrl = '', size = 0 } = file
	if (size) return size
	const { headers } = await fetch(ossUrl, { method: 'HEAD' })
	return parseInt(headers.get('content-length') || '0')
}

const createChunks = async (file: Partial<FileOssProps>, chunkSize: number = CHUNK_SIZE) => {
	const total = await getFileTotal(file)
	const count = Math.ceil(total / chunkSize)
	const chunks = new Map<number, Chunk>()
	for (let i = 0; i < count; i++) {
		const position = [i * chunkSize, Math.min(total - 1, (i + 1) * chunkSize - 1)]
		chunks.set(i, {
			position,
			loaded: 0,
			done: false
		})
	}
	return chunks
}

const getStore = (files: Partial<FileOssProps>[]): Promise<Partial<Columns>[]> => {
	const list = files.map(async file => {
		const { fileName = '', ossUrl = '', size = 0 } = file
		const id = CryptoJS.SHA256(ossUrl).toString(CryptoJS.enc.Hex)
		const chunks = await createChunks(file)
		const createdTime = Date.now()
		return {
			id,
			name: fileName,
			url: ossUrl,
			size,
			progress: 0,
			status: STATUS.WAIT,
			chunks,
			buffers: new Map(),
			createdTime
		}
	})
	return Promise.all(list)
}

export { getStore }
