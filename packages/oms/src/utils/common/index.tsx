import { ChangeEvent } from '@shared/deps/react'
import { Popover, Tooltip } from '@shared/deps/antd'
import { round } from '@shared/deps/lodash'
import DictHandler, { getDictInfo } from '../dict.handler'
import store from '@/store'
import ReactBus from '@/utils/react-bus'
import { encryptData, secretKey } from '@/views/login/components/cross-system/config'
import { getProgressKeyOfConfigList } from '@/api/approval'
import { ProgressOptions } from '../interface'
import _ from '@shared/deps/lodash'
import { SYSTEM_URL_MAP } from '@/const'
import eventBus from '../react-bus'
import CryptoJS from 'crypto-js'

// 对象转url(部分post接口会用到)
const formateObjToParamStr = (paramObj: any) => {
	const filter = (str: string) => {
		// 特殊字符转义
		str += '' // 隐式转换
		str = str.replace(/%/g, '%25')
		str = str.replace(/\+/g, '%2B')
		str = str.replace(/ /g, '%20')
		str = str.replace(/\//g, '%2F')
		str = str.replace(/\?/g, '%3F')
		str = str.replace(/&/g, '%26')
		str = str.replace(/\=/g, '%3D')
		str = str.replace(/#/g, '%23')
		return str
	}
	const sdata = []
	for (let attr in paramObj) {
		sdata.push(`${attr}=${filter(paramObj[attr])}`)
	}
	return sdata.join('&')
}

// 按钮权限校验
const getBtnJurisdiction = (key: string) => {
	const { counter } = store.getState()
	return key in counter.btnGatherer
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

// 根据文件id下载
/** getUrlFn=>下载接口地址方法 */
const downLoadFileFromID = async (
	params: any,
	fileName: string,
	getUrlFn: Function,
	isImage?: boolean,
	downProgress?: (e: any) => void
) => {
	// console.log(id, fileName,getUrlFn)
	try {
		let res: any = await getUrlFn(params, 'blob', downProgress)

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

const downLoadFn = (fileName: string, res: any, isImage?: boolean) => {
	if (fileName) {
		const blob = new Blob([res.data])
		const link = document.createElement('a')
		link.href = URL.createObjectURL(blob)
		link.download = fileName
		link.click()
		link.remove()
	}
}

const downloadFileFromStream = (data: BlobPart, fileName: string) => {
	const blob = new Blob([data])
	let a = document.createElement('a')
	a.href = URL.createObjectURL(blob)
	a.download = fileName
	a.click()
}

const formatNumber = (num: number) => {
	num = Number(num)
	if (num == 0) {
		return num + ''
	} else if (num > 1 && num <= 10000) {
		return num + ''
	} else if (num > 10000 && num <= 10000 * 10000) {
		return round(num / 10000, 2) + '万'
	} else {
		return round(num / (10000 * 10000), 2) + '亿'
	}
}

// 时间戳转自定义格式时间格式
const formatTime = (date: string | number | Date, fmt?: string) => {
	if (!date) return '--'
	date = new Date(date)
	if (!fmt) {
		fmt = 'yyyy-MM-dd hh:mm:ss'
	}
	if (/(y+)/.test(fmt)) {
		fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
	}
	let o: { [key: string]: number } = {
		'M+': date.getMonth() + 1,
		'd+': date.getDate(),
		'h+': date.getHours(),
		'm+': date.getMinutes(),
		's+': date.getSeconds()
	}
	for (let k in o) {
		if (new RegExp(`(${k})`).test(fmt)) {
			let str = o[k] + ''
			fmt = fmt.replace(RegExp.$1, RegExp.$1.length === 1 ? str : ('00' + str).substr(str.length))
		}
	}
	return fmt
}

// json数组根据对象某个属性字段去重
const FilterByName = (data: any, Name: string) => {
	//data是json对象，Name是根据什么字段去重
	var dest = []
	for (var i = 0; i < data.length; i++) {
		var ai = data[i]

		if (i == 0) {
			dest.push(ai)
		} else {
			var filterData = dest.filter(function (e) {
				return e[Name] == ai[Name]
			})

			if (filterData.length == 0) {
				dest.push(ai)
			}
		}
	}

	return dest
}

const isImage = (fileType: string) => {
	const type = fileType.includes('.') ? fileType.split('.')[1] : fileType
	return type && ['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(type)
}

// 金额转换  type:1一位小数
const toPrice = (num?: number, type?: number) => {
	if (num !== 0 && (!num || isNaN(num))) return '--'

	// let value = Number(num).toFixed(2)
	let value = (Math.round(Number(num) * 100) / 100).toString()
	var intPart = Math.trunc(parseInt(value)) // 获取整数部分
	var intPartFormat = intPart.toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') // 将整数部分逢三一断
	var floatPart = '.00' // 预定义小数部分
	if (type == 1) floatPart = '.0'
	var value2Array = value.split('.')
	// =2表示数据有小数位
	if (value2Array.length === 2) {
		floatPart = value2Array[1].toString() // 拿到小数部分
		if (floatPart.length === 1) {
			return intPartFormat + '.' + floatPart + '0'
		} else {
			return intPartFormat + '.' + floatPart
		}
	} else {
		return intPartFormat + floatPart
	}
}

const customRegExp = (e: ChangeEvent<HTMLInputElement>, regexp: RegExp) => {
	e.target.value = e.target.value?.replace(regexp, '')
	return e
}

const showStringByLength = (str: string, length: number, strForEmpty?: string) => {
	if (!str) return strForEmpty || ''

	return str.length > length ? (
		<Tooltip
			placement="topLeft"
			title={str}
			arrow={{ pointAtCenter: true }}
			color="#fff"
			styles={{ body: { color: '#333' } }}
		>
			{str.slice(0, length)}...
		</Tooltip>
	) : (
		str
	)
}
export const showStringAndTitleByLength = (
	str: string | undefined,
	length: number,
	title: string,
	strForEmpty?: string
) => {
	if (!str) return strForEmpty || ''

	return title ? (
		<Popover placement="topLeft" title={str} content={title} color="#fff" overlayInnerStyle={{ color: '#333' }}>
			{str}
		</Popover>
	) : (
		str
	)
}
const showFileStringByLength = (str: string | undefined, length: number, strForEmpty?: string) => {
	if (!str) return strForEmpty || ''

	let fontLength = str.lastIndexOf('.')
	return fontLength > length ? (
		<Tooltip placement="topLeft" title={str} color="#fff" styles={{ body: { color: '#333' } }}>
			...{str.slice(fontLength - length, str.length)}
		</Tooltip>
	) : (
		str
	)
}

const hideNumber = (text: string, prefixLength?: number, suffixLength?: number) => {
	if (!text) return ''
	if (typeof text !== 'string') return ''
	if (!/^\d+$/.test(text)) return '' // 严格数字校验
	prefixLength = prefixLength || 3
	suffixLength = suffixLength || 4
	// 添加安全长度处理
	const validPrefix = Math.max(0, Math.min(prefixLength, text.length))
	const validSuffix = Math.max(0, Math.min(suffixLength, text.length - validPrefix))

	var prefix = text.slice(0, validPrefix)
	var suffix = text.slice(-validSuffix)

	try {
		var star = '*'.repeat(Math.max(0, text.length - validPrefix - validSuffix))
		return prefix + star + suffix
	} catch (e) {
		return text
	}
}

// 跨系统跳转
const crossSystem = (
	type: 'crm' | 'oms' | 'orderMall', // 跳转的系统
	user: any, // 用户信息
	target: {
		// 跳转目标
		path: string // 路径
		options?: {
			// 传参，目前只有state
			state: any
		}
	}
) => {
	const { VITE_APP_ENV } = import.meta.env
	const params = {
		statue: 'cross-system',
		user,
		source: {
			// path: `${SYSTEM_URL?.crm?.[VITE_APP_ENV || '']}`
			path: `${SYSTEM_URL_MAP.crm}`
		},
		target
	}
	// 使用示例
	const dataToEncrypt = JSON.stringify(params)
	// 加密
	const encryptedData = encryptData(dataToEncrypt, secretKey)
	let data = encodeURIComponent(encryptedData)
	// window.open(`${SYSTEM_URL?.[type]?.[VITE_APP_ENV || '']}/?currentObj=${data}`)
	window.open(`${SYSTEM_URL_MAP?.[type]}/?currentObj=${data}`)
}

// 深拷贝
const deepCopy = (val: any) => JSON.parse(JSON.stringify(val))

const getProgressKeyOfConfig = (processKey: string = '') => {
	return new Promise<string[] | undefined>(resolve => {
		getProgressKeyOfConfigList<Partial<ProgressOptions>[] | null>(processKey)
			.then(({ data }) => {
				const options = data?.map(({ progressName }) => progressName ?? '')
				resolve(options)
			})
			.catch(() => {
				resolve([])
			})
	})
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

// setSession
export const setSession = (name: string, value: any) => {
	localStorage.setItem(name, JSON.stringify(value))
}
// getSession
export const getSession = (name: string) => {
	const value = localStorage.getItem(name)
	return value && value != 'undefined' ? JSON.parse(value) : value
}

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
const getDictDetails = getDictInfo
export {
	ReactBus,
	DictHandler,
	formateObjToParamStr,
	getBtnJurisdiction,
    getDictInfo,
    getDictDetails,
	downloadFileFromUrl,
	downLoadFileFromID,
	downLoadFn,
	downloadFileFromStream,
	formatNumber,
	formatTime,
	FilterByName,
	isImage,
	toPrice,
	customRegExp,
	showStringByLength,
	showFileStringByLength,
	hideNumber,
	crossSystem,
	deepCopy,
	getProgressKeyOfConfig,
	deepOmitBy,
	deepOmit,
	getTextHash,
	getFileExtension,
	eventBus
}
