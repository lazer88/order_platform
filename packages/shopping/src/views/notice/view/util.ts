import { FILE_SIZE_MAP } from './config'

const getFileSize = async (url: string = '') => {
	try {
		if (FILE_SIZE_MAP.has(url)) {
			return FILE_SIZE_MAP.get(url) ?? 0
		} else {
			const response = await fetch(url, { method: 'HEAD' })
			const length = response.headers.get('content-length')
			const size = length ? parseInt(length) : 0
			FILE_SIZE_MAP.set(url, size)
			return size
		}
	} catch {
		throw new Error('获取文件大小失败')
	}
}

export { getFileSize }
