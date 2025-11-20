const getHasBtnByKey = (key: string) => {
	return key in {}
}

const getFileExtension = (filename: string) => {
	if (typeof filename !== 'string' || !filename.trim()) return ''

	// 兼容不同系统路径分隔符（\ 或 /）
	const baseName = filename.split(/[\\/]/).pop() ?? ''

	// 去除可能的查询参数或锚点（例如 URL 场景）
	const cleanName = baseName.split(/[?#]/)[0]

	// 兼容中文全角句号（。）
	const lastDotIndex = Math.max(cleanName.lastIndexOf('.'), cleanName.lastIndexOf('。'))

	// 没有句号，说明没有后缀
	if (lastDotIndex === -1) return ''

	// 如果以点开头且只有一个点，如 `.env` 或 `.gitignore`
	if (lastDotIndex === 0 && cleanName.indexOf('.', 1) === -1 && cleanName.indexOf('。', 1) === -1) {
		return ''
	}

	// 获取扩展名部分
	const ext = cleanName.slice(lastDotIndex + 1).trim()

	// 处理末尾带点或没有扩展内容的情况，如 "file." 或 "file。"
	return ext === '' ? '' : ext
}

const formatFileSize = (bytes: number, decimals = 2) => {
	if (bytes === 0) return '0 Bytes'
	const k = 1024
	const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
	const i = Math.floor(Math.log(bytes) / Math.log(k))
	return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`
}
export const downloadFileFromUrl = async (url: string, fileName?: string) => {
    // axios.get(fileUrl, { responseType: 'blob' }).then(res => {
    //     const blob = new Blob([res.data])
    //     let a = document.createElement('a')
    //     a.href = URL.createObjectURL(blob)
    //     a.download = fileName
    //     a.click()
    // })
    console.log(url, fileName)

    const a = document.createElement('a')
    if (fileName) {
        const response = await fetch(url) // 内容转变成blob地址
        const blob = await response.blob() // 创建隐藏的可下载链接
        const objectUrl = window.URL.createObjectURL(blob)
        a.href = objectUrl
        a.download = fileName
    } else {
        a.href = url
    }
    a.click()
    a.remove()
    return true
}
export const downLoadFileFromID = async (
    params: any,
    fileName: string,
    getUrlFn: Function,
    isImage?: boolean,
    downProgress?: (e: any) => void
) => {
    console.log(params, fileName,getUrlFn)
    try {
        let res: any = await getUrlFn(params, 'blob', downProgress)
        console.log(res)
        if (isImage) {
            return { src: window.URL.createObjectURL(res.data), id: res.headers?.fileid }
        }
        
        downLoadFn(fileName, res, isImage)
    } catch (error) {
        if (isImage) {
            return new Promise((res, rej) => {
                res({ id: null, src: null })
            })
        }
    }
}

export const downLoadFn = (fileName: string, res: any, isImage?: boolean) => {
    if (fileName) {
        const blob = new Blob([res.data])
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = fileName
        link.click()
        link.remove()
    }
}

export { getHasBtnByKey, getFileExtension, formatFileSize }
