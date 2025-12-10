// 深度递归、转换oss地址为阿里云地址
type Replace<T> = Array<T> | T | string

const isPlainObject = (obj: any): obj is Record<string, any> => {
	return obj !== null && typeof obj === 'object' && obj.constructor === Object
}

const deepReplace = <T = Record<string, any>>(obj: Replace<T>): Replace<T> => {
	if (Array.isArray(obj)) {
		return obj.map(deepReplace) as Replace<T> // 强制转换返回类型
	} else if (isPlainObject(obj)) {
		return Object.fromEntries(
			Object.entries(obj).map(([key, value]: [string, any]) => [
				key,
				deepReplace(value) // 递归处理每个字段
			])
		) as Replace<T> // 强制转换返回类型
	} else if (typeof obj === 'string') {
		const pathname = `${location.host}/oss`
		// 检查是否包含指定字符串并替换
		return obj.includes(pathname)
			? obj.replace(new RegExp(pathname, 'g'), 'yxythpt.oss-cn-shenzhen.aliyuncs.com')
			: obj
	}
	return obj // 返回原始值
}

const getCurrentTime = () => {
	return new Promise<number>((resolve, reject) => {
		const xhr = new XMLHttpRequest()
		const orignUrl = location.origin.includes('localhost') ? `${location.origin}/gateway/gree-business-order-admin/admin-api/v1/sliderCaptcha/sliderCaptchaEnable` : location.origin
		xhr.open('GET', orignUrl, true)
		xhr.send()
		xhr.onload = () => {
			const time = new Date(xhr.getResponseHeader('Date') ?? '').getTime()
			resolve(time)
		}
		xhr.onerror = () => {
			reject()
		}
	})
}

export { deepReplace, getCurrentTime }
