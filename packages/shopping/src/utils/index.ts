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
	getTextHash,
	eventBus
}
