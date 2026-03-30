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

	// 1. 提取最后的文件名部分（兼容 Windows 和 Unix 路径）
	const baseName = filename.split(/[\\/]/).pop() ?? ''

	// 2. 找到最后一个点的位置（兼容中英文点）
	const lastDotIndex = Math.max(baseName.lastIndexOf('.'), baseName.lastIndexOf('。'))

	// 3. 拦截没有后缀，或者点在开头（如 .gitignore, .env）的情况
	if (lastDotIndex <= 0) return ''

	// 4. 截取点后面的完整内容
	// 对于 "测试带#名称文件.docx"，这里拿到的是 "docx"
	// 对于 "file.png?v=1#top"，这里拿到的是 "png?v=1#top"
	const extWithParams = baseName.slice(lastDotIndex + 1)

	// 5. 剔除可能的 URL 参数和锚点，只保留纯扩展名
	const cleanExt = extWithParams.split(/[?#]/)[0]

	return cleanExt.trim()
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
