import { MAX_CONCURRENT_CHUNKS_SIZE, MIN_CONCURRENT_CHUNKS_SIZE } from './config'
import _ from '@shared/deps/lodash'

const getFileMap = async (handle: FileSystemDirectoryHandle | null) => {
	const fileMap = new Map<number, Blob>()
	if (handle) {
		for await (const [name, entry] of handle.entries()) {
			if (entry instanceof FileSystemFileHandle) {
				const file = await entry.getFile()
				fileMap.set(parseInt(name), file)
			}
		}
	}
	return fileMap
}

const getMaxChunkConcurrentSize = (length: number) => {
	const max = Math.max(MAX_CONCURRENT_CHUNKS_SIZE / length, MIN_CONCURRENT_CHUNKS_SIZE)
	return Math.min(max, MAX_CONCURRENT_CHUNKS_SIZE)
}

export { getMaxChunkConcurrentSize, getFileMap }
