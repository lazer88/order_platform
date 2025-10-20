import loginClose from './login.close'
import DictHandler from './dict.handler'
import _ from '@shared/deps/lodash'
import { NavigateOptions, To } from 'react-router-dom'
import { getBtnJurisdiction, downloadFileFromStream, formatTime, toPrice } from './common'
import eventBus from './react-bus'
import CryptoJS from 'crypto-js'

const ADD_INDEX = <T extends object>(list?: readonly Partial<T>[]) => {
	return list?.map((item, index) => _.assign(item, { index }))
}

const navigate = (to: To, options: NavigateOptions) => {
	const p = btoa(
		encodeURIComponent(
			JSON.stringify({
				to,
				options
			})
		)
	)
	window.open(`url-handler?p=${p}`)
}

const ObjectStructure = 1

const ObjectMapStructure = 2

const getDictInfo = async <T = any>(
	code: string,
	defaults?: boolean,
	structure?: typeof ObjectStructure | typeof ObjectMapStructure,
	valueToNumber?: boolean
) => {
	return await (DictHandler(code, { defaults, structure, valueToNumber }) as unknown as Promise<T>)
}

type FilterCallback = (value: any, key?: string | number) => boolean
const deepOmitBy = <T extends object | null | undefined>(input: T, predicate: FilterCallback = _.isUndefined): T => {
	if (_.isArray(input)) {
		// Handle arrays: filter recursively and remove elements matching the predicate
		return input.filter(item => !predicate(item)).map(item => deepOmitBy(item, predicate)) as unknown as T
	} else if (_.isPlainObject(input)) {
		// Handle objects: recursively filter properties
		return _.omitBy(
			_.mapValues(input, item => deepOmitBy(item, predicate)),
			predicate
		) as T
	}
	// Return other types directly
	return input
}

/**
 * 深度删除对象或对象数组中的指定字段
 * @param input 原对象或对象数组
 * @param keys 要删除的键名（可以是单个或多个）
 * @returns 新对象或新对象数组（不会修改原对象）
 */
const deepOmit = <T extends Record<string, any> | Record<string, any>[]>(input: T, keys: string[] | string): T => {
	const omitKeys = Array.isArray(keys) ? keys : [keys]
	const omitDeep = (value: any): any => {
		if (_.isArray(value)) {
			return value.map(omitDeep)
		} else if (_.isPlainObject(value)) {
			const newObj: Record<string, any> = {}
			_.forOwn(value, (v, k) => {
				if (!omitKeys.includes(k)) {
					newObj[k] = omitDeep(v)
				}
			})
			return newObj
		}
		return value
	}

	return omitDeep(input)
}

const getTextHash = (text: string) => {
	// 使用 SHA-256 算法计算哈希值
	const hash = CryptoJS.SHA256(text)
	// 将哈希值转换为十六进制字符串表示
	return hash.toString(CryptoJS.enc.Hex)
}

const downloadFileFromUrl = async (url: string, fileName?: string) => {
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

// 深拷贝
const deepCopy = (val: any) => JSON.parse(JSON.stringify(val))

// 获取文件后缀名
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

export {
	getBtnJurisdiction,
	formatTime,
	toPrice,
	downloadFileFromStream,
	downloadFileFromUrl,
	deepCopy,
	loginClose,
	DictHandler,
	ADD_INDEX,
	navigate,
	getDictInfo,
	deepOmitBy,
	deepOmit,
	getTextHash,
	getFileExtension,
	eventBus
}
