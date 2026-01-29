import { ChangeEvent } from '@shared/deps/react'
import { Popover, Tooltip } from '@shared/deps/antd'
import { round } from '@shared/deps/lodash'
// import DictHandler from './dict.handler'
import DictHandler, { getDictDetails } from './dict.handler'
import store from '@/store'
import { encryptData, secretKey } from '@/views/login/components/cross-system/config'
import { REG_EXP, SYSTEM_URL_MAP } from '@/const'
import loginClose from './login.close'
import _ from '@shared/deps/lodash'
import { NavigateOptions, To } from 'react-router-dom'
import eventBus from './react-bus'
import CryptoJS from 'crypto-js'

// 对象转url(部分post接口会用到)
export const formateObjToParamStr = (paramObj: any) => {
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
export const getBtnJurisdiction = (key: string) => {
	const { counter } = store.getState()
	return key in counter.btnGatherer
}

// 检索框(过滤全角字符+全角空格+首尾半角空格+最大字节限制)
// 特殊符号定义：~ @ # $ ^ & * | / ￥ ——  后端特殊含义字符_ \ %
export const defaultSearchInput = (data: any, maxCount = 100) => {
	return bystesLength(
		data
			.replace(/[\uFF00-\uFF5E]/g, '')
			.replace(/[\u3000]/g, '')
			.replace(/[\u007e\u0040\u0023\u0024\u005e\u0026\u002a\u007c\u002f\uffe5\u2014\u005f\u005c\u0025]/g, '')
			.trim(),
		maxCount
	)
}

// 计算字节数
export const bystesLength = (str: string, maxCount: number) => {
	let count = 0
	for (let i = 0; i < str.length; i++) {
		if (str.charCodeAt(i) > 255) {
			count += 2
		} else {
			count++
		}
		if (count >= maxCount) {
			return str.substring(0, i + 1)
		}
	}
	return str
}

// 中文姓名校验器(只能输入汉字，最多10个)
export const checkName = (name: any) => {
	if (!/^[\u4E00-\u9FA5]{1,10}$/.test(name)) {
		return false
	}
	return true
}

// 手机号码校验器（只能输入数字，1开头,第二位为3~9，后面9位为1~9）
export const checkPhone = (phone: any) => {
	if (!REG_EXP[1].test(phone)) {
		return false
	}
	return true
}

// 身份证校验器（只能输入18位数字或者大写X）
export const checkIdCard = (num: any) => {
	if (!/(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(num)) {
		return false
	}
	return true
}

// 字典项查询
export { getDictDetails }
// /** 默认返回数组结构 structure可改变返回的结构 */
// export const getDictDetails: (
// 	code: string,
// 	defaults?: boolean,
// 	structure?: 'object' | 'objectAndList' | '',
// 	valueNumber?: boolean
// ) => any = async (code, defaults, structure, valueNumber) => DictHandler(code, { defaults, structure, valueNumber })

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

// 根据文件id下载
/** getUrlFn=>下载接口地址方法 */
export const downLoadFileFromID = async (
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

export const downloadFileFromStream = (data: BlobPart, fileName: string) => {
	const blob = new Blob([data])
	let a = document.createElement('a')
	a.href = URL.createObjectURL(blob)
	a.download = fileName
	a.click()
}

export const formatNumber = (num: number) => {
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
export const formatTime = (date: string | number | Date, fmt?: string) => {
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
export const FilterByName = (data: any, Name: string) => {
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

export const isImage = (fileType: string) => {
	const type = fileType.includes('.') ? fileType.split('.')[1] : fileType
	return type && ['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(type)
}

// 金额转换
export const toPrice = (num: number) => {
	if (!num) return '0.00'
	if (isNaN(num)) return ''

	// let value = Number(num).toFixed(2)
	let value = (Math.round(Number(num) * 100) / 100).toString()
	var intPart = Math.trunc(parseInt(value)) // 获取整数部分
	var intPartFormat = intPart.toString().replace(/(\d)(?=(?:\d{3})+$)/g, '$1,') // 将整数部分逢三一断
	var floatPart = '.00' // 预定义小数部分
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

// 文件size单位转换
export function bytesToSize(sizes: number) {
	let mySize = ''
	if (sizes == 0) return 0 + 'B'
	if (sizes < 1 * 1024) {
		// 小于1KB转换为B
		mySize = round(sizes, 2) + 'B'
	} else if (sizes >= 1 * 1024 * 1024 && sizes < 1 * 1024 * 1024 * 1024) {
		// 大于1MB转换为MB
		mySize = round(sizes / 1024 / 1024, 2) + 'MB'
	} else if (sizes >= 1 * 1024 * 1024 * 1024) {
		// 大于1GB转换为GB
		mySize = round(sizes / 1024 / 1024 / 1024, 2) + 'GB'
	} else {
		mySize = round(sizes / 1024, 2) + 'KB'
	}
	return mySize
}

export const inputLimitedReg = (type: number) =>
	({
		1: /[^a-z0-9A-Z\u4e00-\u9fa5\u0800-\u4e00',.():;"![\]{}<>=?，。《》【】（）：；“”、？！‘’=]/g, //中英文数字、半角标点、全角标点
		2: /[^a-zA-Z0-9]/g, //英文数字
		3: REG_EXP[1], //手机号
		4: /^(0\d{2,3}-)?(\d{7,8})(-(\d{1,4}))?$/, //固定电话
		5: /[^a-z0-9A-Z\u4e00-\u9fa5\u3400-\u4db5]/g, //中英文数字
		6: new RegExp(
			/(?:^[\da-zA-Z\u4e00-\u9fa5-_~,.();:'"={}<>?!…\[\]]+?(?:[\ \da-zA-Z\u4e00-\u9fa5-_~,.();:'"={}<>?!…\[\]]+[\da-zA-Z\u4e00-\u9fa5-_~,.();:'"={}<>?!…\[\]])?$)/
		), // 中英文数字，半角标点符号
		7: /[^a-z0-9A-Z\u4e00-\u9fa5\u3400-\u4db5,.();:'"=+[\]{}?!_~，。《》【】（）：；“”、？！‘’=……—~ @ # $ ^ & * | \/ ￥ ——-]/g, //中英文数字、(半角/全角/特殊)符号
		8: /^\S.*\S$|(^\S{0,1}\S$)/g, //允许中间空格
		9: /[^0-9\uFF10-\uFF19.]/g, //半角数字，全角数字.
		10: /[^a-zA-Z\u4e00-\u9fa5\u3400-\u4db5]/g, //中英文
		11: /[^a-zA-Z\u4e00-\u9fa5\u3400-\u4db5,.();:'"=+[\]{}?!_~，。《》【】（）：；“”、？！‘’=……—~ @ # $ ^ & * | \/ ￥ ——-]/g //中英文、(半角/全角/特殊)符号
	}[type] || /[]/g)

// xss注入过滤
export const xssReplace = (str: string) => {
	return str
		.replace(/<(link|style|script|iframe|object|embed).*?>/gi, '')
		.replace(/<\/(link|style|script|iframe|object|embed)>/gi, '')
		.replace(/<[a-z].* on.*?>/gi, e => `${e.slice(0, e.indexOf(' '))}>`)
		.replace(/<a\s+(?:[^>]*?\s+)?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, '$2')
}
export const getFileExtension = (filename: string) => {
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
// 异步执行函数
export const asyncExecution = (fun: () => void) => {
	new Promise<void>(e => e()).then(fun)
}

export const customRegExp = (e: ChangeEvent<HTMLInputElement>, regexp: RegExp) => {
	e.target.value = e.target.value?.replace(regexp, '')
	return e
}

export const showStringByLength = (str: string | undefined, length: number, strForEmpty?: string) => {
	if (!str) return strForEmpty || ''

	return str.length > length ? (
		<Tooltip placement="topLeft" title={str} color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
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
		<Popover placement="topLeft" title={str} content={title} color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
			{str}
		</Popover>
	) : (
		str
	)
}
export const showFileStringByLength = (str: string | undefined, length: number, strForEmpty?: string) => {
	if (!str) return strForEmpty || ''

	let fontLength = str.lastIndexOf('.')
	return fontLength > length ? (
		<Tooltip placement="topLeft" title={str} color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
			...{str.slice(fontLength - length, str.length)}
		</Tooltip>
	) : (
		str
	)
}

// 深拷贝
export const deepCopy = (val: any) => JSON.parse(JSON.stringify(val))

// 图片懒加载
const callback = (list: IntersectionObserverEntry[]) => {
	for (let { target, isIntersecting } of list) {
		if (isIntersecting) {
			target.setAttribute('src', target.getAttribute('data-src') || '')
			InterObserver.unobserve(target)
		}
	}
}
const InterObserver = new IntersectionObserver(callback)
export const lazyImage = (e: Element[] | HTMLImageElement | HTMLImageElement[] | null) => {
	if (e) {
		if (e instanceof Array) {
			for (let _e of e) {
				InterObserver.observe(_e)
			}
		} else {
			InterObserver.observe(e)
		}
	}
}

// 跨系统跳转
export const crossSystem = (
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
			path:`${SYSTEM_URL_MAP.crm}`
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

// setSession
export const setSession = (name: string, value: any) => {
	localStorage.setItem(name, JSON.stringify(value))
}
// getSession
export const getSession = (name: string) => {
	const value = localStorage.getItem(name)
	return value && value != 'undefined' ? JSON.parse(value) : value
}

export { DictHandler }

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


export {
    ADD_INDEX,
    navigate,
    getDictInfo,
    deepOmitBy,
    deepOmit,
    getTextHash,
    eventBus
}
