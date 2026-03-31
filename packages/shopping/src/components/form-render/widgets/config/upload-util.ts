// TODO: 添加部分文件类型
const magicNumbersMap: Record<string, string | string[]> = {
	ffd8ffe0: 'JPG', // JPG 文件
	ffd8ffe000: 'JPG',
	ffd8ffe1: 'JPG', // JPG 文件
	'3c73766720': 'SVG', // SVG 文件
	'89504e47': 'PNG', // PNG 文件
	'47494638': 'GIF', // GIF 文件
	'25504446': 'PDF', // PDF 文件
	'504b0304': ['ZIP', 'XLSX', 'DOCX', 'PPTX'], // ZIP 文件（包括 DOCX、XLSX、PPTX 等 Office 文件）
	'3c21444f': 'DOCX', // DOCX 文件
    'd0cf11e0': 'DOC',
	'52617221': 'RAR', // RAR 文件
	d0cf11e0a1: 'XLS', // XLS 文件
	'213c6172': 'DEB', // DEB 包文件
	'377abcaf': '7Z', // 7-Zip 文件
	'3c3f786d': 'XML', // XML 文件
	'494433': 'MP3', // MP3 文件
	'00000018': 'MP4', // MP4 文件
	'5249464646': 'WEBP',
	'52494646': ['AVI', 'WAV', 'WEBP'], // AVI 视频文件或 WAV 音频文件、WebP 图像文件
	'4d5a900003': 'EXE', // 可执行文件 (EXE)
	'424d': 'BMP', // BMP 图像文件
	'49492a00': 'TIFF', // TIFF 图像文件（小端字节序）
	'4d4d002a': 'TIFF', // TIFF 图像文件（大端字节序）
	'00000100': 'ICO', // ICO 图标文件
	'4d5a9000': 'EXE', // EXE文件
	'4d5a5000': 'EXE', // EXE文件
	'3c68746d6c': 'HTML' // HTML 文件
}

/** 校验文件格式是否符合 */
export const checkFileFormat = async (file: File, accept?: string) => {
	if (accept === '*') {
		return true
	}
	const fileNameSuffix = file.name.split('.').pop()?.toUpperCase() as string
	const acceptSuffix = accept?.split(',').map(item => item.split('.').pop()?.toUpperCase())
	if (!acceptSuffix?.includes(fileNameSuffix)) {
		return false
	}
	const fileMagicType = await checkFileMagicType(file)
	if (fileMagicType) {
		if (fileMagicType instanceof Array) {
			return fileMagicType.includes(fileNameSuffix)
		} else {
			return fileMagicType === fileNameSuffix
		}
	} else {
		// 没有识别到文件名
		return true
	}
}

/** 检查文件魔数 */
const checkFileMagicType = (file: File) => {
	const reader = new FileReader()

	return new Promise<string | string[] | undefined>((resolve, reject) => {
		if (file) {
			const fileFirst = file?.slice(0, 1024 * 1024)
			reader.onload = event => {
				const { result } = event.target as { result: ArrayBuffer | null }
				if (result) {
					const array = new Uint8Array(result).subarray(0, 4)
					const header = array.reduce((string, byte) => {
						return string + byte.toString(16).padStart(2, '0')
					}, '')
					console.log('header', header)
					// 匹配魔数
					if (header in magicNumbersMap) {
						resolve(magicNumbersMap[header])
						console.log(`这是一个 ${magicNumbersMap[header]} 文件`)
					} else {
						console.log('未知文件格式')
						resolve(undefined)
					}
				}
			}
			reader.readAsArrayBuffer(fileFirst)
		} else {
			reject(new Error('文件不存在'))
		}
	})
}
