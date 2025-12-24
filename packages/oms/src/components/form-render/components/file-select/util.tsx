import { upload } from '@/api/request'
import { FCP, OssFileColumn, Result } from './interface'
import { Space, Tag, Typography } from 'antd'
import { MAX_SIZE, MAX_COUNT, RESULT } from './config'
import _ from 'lodash'

const magicNumbers: Record<string, string | string[]> = {
	// Documents
	D0CF11E0A1B11AE1: ['doc', 'xls', 'ppt'],
	'504B0304': ['docx', 'xlsx', 'pptx', 'zip'],
	'25504446': 'pdf',

	// Images
	'89504E470D0A1A0A': 'png',
	FFD8FF: 'jpg',

	// Archives
	'526172211A0700': 'rar',
	'526172211A070100': 'rar',
	'377ABCAF271C': '7z',
	EDACBD08: 'iso'
}

const getFileMagicNumber = (file: File) => {
	return new Promise<string | string[]>(resolve => {
		// 确保读取长度在有效范围内
		// 创建文件读取器
		const reader = new FileReader()
		// 读取文件前N字节
		const blob = file.slice(0, 10)
		// 成功读取处理
		reader.onload = event => {
			if (event.target?.readyState === FileReader.DONE) {
				const uint8Array = new Uint8Array(event.target.result as ArrayBuffer)
				const hex = Array.from(uint8Array)
					.map(b => b.toString(16).padStart(2, '0'))
					.join('')
					.toUpperCase()
				for (const magic in magicNumbers) {
					if (hex.startsWith(magic)) {
						resolve(magicNumbers[magic])
					}
				}
				resolve('')
			} else {
				resolve('')
			}
		}
		// 错误处理
		reader.onerror = () => resolve('')
		reader.readAsArrayBuffer(blob)
	})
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

const getOmitAccept = async (files: File[], config: Partial<FCP>) => {
	const { accept } = config
	if (accept) {
		const types = accept.split(',').map(item => item.trim().replaceAll('.', ''))
		const list = files.map(async file => {
			const fileExtension = getFileExtension(file.name)
			const type = await getFileMagicNumber(file)
			const magicNumberTyps = Array.isArray(type) ? type : [type]
			return types.some(type => magicNumberTyps.includes(type)) && types.includes(fileExtension) ? file : null
		})
		const listResult = (await Promise.all(list)).filter(Boolean) as File[]
		const fails = files.filter(file => !listResult.some(item => item === file)).map(file => file.name)
		if (fails.length) {
			const msg = fails.map((name, index) => <Tag key={index}>{name}</Tag>)
			const content = <Space>文件类型错误{msg}</Space>
			return Promise.reject(content)
		}
		return listResult
	} else {
		return files
	}
}

const getFileChecker = async (files: FileList | null, config: Partial<FCP>) => {
	const { maxSize = MAX_SIZE } = config
	const fileList = Array.from(files ?? [])
	// 过滤超过最大限制的文件
	const omitMaxSize = fileList.filter(file => file.size <= maxSize * 1024 * 1024)
	// 过滤不允许的文件类型
	const omitAccept = await getOmitAccept(omitMaxSize, config)
	const sizeCheckFail = fileList.filter(file => !omitMaxSize.some(item => item === file)).map(file => file.name)
	if (sizeCheckFail.length) {
		const msg = sizeCheckFail.map((name, index) => <Tag key={index}>{name}</Tag>)
		const content = <Space>文件大小超过限制{msg}</Space>
		return Promise.reject(content)
	}
	return omitAccept
}

const getFileSelect = (config: Partial<FCP>) => {
	return new Promise<Partial<OssFileColumn>[] | File[]>((resolve, reject) => {
		const input = document.createElement('input')
		const { accept = '', multiple = false, count = 0, maxCount = MAX_COUNT, result = RESULT.URL } = config
		input.type = 'file'
		input.accept = accept
		input.multiple = multiple
		input.onchange = e => {
			const { files } = (e.target ?? {}) as HTMLInputElement
			input.remove()
			if (count + Array.from(files ?? []).length <= maxCount) {
				getFileChecker(files, config)
					.then(files => {
						const formData = new FormData()
						for (let i = 0; i < files.length; i++) {
							formData.append('files', files[i])
						}
						if (result === RESULT.FILE) {
							resolve(files)
						} else {
							upload<Result>(formData).then(({ data }) => {
								const list = data.map(item => {
									const { oldFileName = '', fileSize, url } = item
									const fileType = getFileExtension(oldFileName)
									return {
										fileName: oldFileName,
										fileType,
										size: fileSize,
										ossUrl: url
									}
								})
								resolve(list)
							})
						}
					})
					.catch(reject)
			} else {
				const msg = (
					<>
						最多只能上传<Typography.Link>{maxCount}</Typography.Link>个文件,请重新选择
					</>
				)
				reject(msg)
			}
		}
		input.hidden = true
		input.click()
		document.body.appendChild(input)
	})
}

export { getFileExtension, getFileSelect }
