import axios, { AxiosError, AxiosRequestConfig } from '@shared/deps/axios'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { setToken } from '@/store/features/counter'
import { OAUTH } from './request'
import store from '@/store'
import { deepReplace, getCurrentTime } from './utils'
import { notification } from '@shared/deps/antd'

// 创建服务
const service = axios.create({
	baseURL: `/gateway`,
	timeout: 30000
})
// 错误提示
const setError = (value: string) => {
	notification.error({
		message: '提示',
		description: value,
		placement: 'topRight'
	})
}

// 接口重连次数
const reconnection: Record<string, number> = {}

// 退出登录
const onResetUserInfo = () => {
	// 处理从其他系统过来 token已经过期后，存一下ChangeValue，清缓存后赋值(不清楚为什么有时候判断ChangeValue有没有值再退出这个逻辑会有问题所以暂时改成这样)
	// if(!localStorage.getItem('oms-change-Value')){
	let ChangeValue = null
	if (localStorage.getItem('oms-change-Value')) {
		ChangeValue = localStorage.getItem('oms-change-Value')
	}
	Object.keys(localStorage)
		.filter(key => /oms/.test(key) && key !== 'oms-device-key')
		.map(key => localStorage.removeItem(key))
	if (ChangeValue) {
		localStorage.setItem('oms-change-Value', ChangeValue)
	}
	if (location.pathname === toAdminPath('/login')) {
		window.location.reload()
	} else {
		setError('登录超时、请重新登录')
		setTimeout(() => {
			if (location.pathname === toAdminPath('/url-handler')) {
				location.href = `${toAdminPath('/login/url-handler')}${location.search}`
			} else {
				window.location.reload()
			}
		}, 3000)
	}

	// }
}

// 请求拦截器
const { APP_ENV } = store.getState().counter
const Authorization: { [key: string]: string } = {
	dev: 'YnVzaW5lc3Mtb3JkZXItYWRtaW46MTIzNDU2',
	qa: 'YnVzaW5lc3Mtb3JkZXItYWRtaW46MTIzNDU2',
	uat: 'YnVzaW5lc3Mtb3JkZXItYWRtaW46Z3JlZXVhdA==',
	prod: 'YnVzaW5lc3Mtb3JkZXItYWRtaW46Z3JlZXByb2Q='
}

service.interceptors.request.use(
	config => {
		const { headers } = config
		if (headers) {
			// 统一注入 token
			if (!headers.Authorization) {
				const { token } = store.getState().counter
				const tokenValue = token
					? `${token.type.replace(/[a-z]{1}/, e => e.toUpperCase())} ${token.access}`
					: `Basic ${Authorization[APP_ENV]}`
				headers.Authorization = tokenValue
			}
			headers['Content-Type'] = 'application/json'
		}

		return deepReplace(config)
	},
	err => {
		return Promise.reject(err)
	}
)

// 是否正在刷新的标记
let tokenRenewStatus = true
// 重试队列，每一项将是一个待执行的函数形式
let requests: ((e: string) => void)[] = []

// 处理token失效
const onTokenRenew = async (config: AxiosRequestConfig) => {
	const { headers, url } = config ?? {}
	// 如果是退出登录，直接退出
	if (url === '/gree-business-order-auth/oauth/logout') {
		onResetUserInfo()
	}
	if (tokenRenewStatus) {
		// 获取token
		const token: Record<'refresh' | 'type', string> = JSON.parse(localStorage.getItem('oms-token') ?? '{}')
		if (token?.refresh) {
			const { refresh, type } = token
			// 清除已经失效的access_token
			let time = new Date().getTime()
			try {
				time = (await getCurrentTime()) || new Date().getTime()
			} catch (err) {
				console.log(err)
			}
			const tokenParams = {
				data: {
					grantType: 'refresh_token',
					requestTime: time
				},
				headers: {
					...headers,
					Authorization: `Basic ${Authorization[APP_ENV]}`
				},
				method: 'POST',
				url: `${OAUTH}/token?refreshToken=${refresh}`
			}
			tokenRenewStatus = false
			service
				.request(tokenParams)
				.then(({ data: { token_type, access_token, refresh_token } }) => {
					// 缓存新的token
					const token = {
						type: token_type,
						access: access_token,
						refresh: refresh_token,
						time: Date.now()
					}
					tokenRenewStatus = true
					store.dispatch(setToken(token))
					localStorage.setItem('oms-token', JSON.stringify(token))
					// 刷新页面重新加载请求
					const toUpperCase = ([first, ...reslut]: string) => [first.toUpperCase(), ...reslut].join('')
					// window.location.reload()
					for (let fun of requests) {
						const _token = `${toUpperCase(type)} ${access_token}`
						fun(_token)
					}
					// 执行完成后，清空队列
					requests = []
				})
				.catch(() => {
					onResetUserInfo()
				})
		} else {
			// 无token直接返回登录页
			return false
		}
	}

	if (!url?.includes(`${OAUTH}/token?refreshToken=`)) {
		const retryOriginalRequest = new Promise(resolve => {
			requests.push((token: string) => {
				// 因为config中的token是旧的，所以刷新token后要将新token传进来
				if (config.headers) {
					config.headers.Authorization = token
					resolve(service.request(config))
				}
			})
		})
		return retryOriginalRequest
	}
}

// 响应拦截器
service.interceptors.response.use(
	// 请求成功处理器
	({ status, headers, data, config }) => {
		// 判断当前请求是否成功
		const { code, popupType } = data
		if (status === 200) {
			const { responseType } = config
			if (code === '00000') {
				return data
			} else if (['blob', 'arraybuffer'].includes(responseType ?? '')) {
				return { data, headers }
			}
		}
		if (popupType === 1) {
			// 失败（请求成功，业务失败），消息提示
			setError(data.message || data.msg)
		} else if (popupType === 2) {
		}
		return Promise.reject(data)
	},
	async (err: AxiosError) => {
		if (!axios.isCancel(err)) {
			const { config = {}, request = {} } = err
			// 请求失败处理器
			const { method, url, responseType } = config
			const { status, response } = request

			// 输出错误信息
			const ers: Record<string, string> = {
				0: '网络异常、请检查网络连接！',
				404: '接口不存在！'
			}
			if ([0, 404].includes(status)) {
				setError(ers[status])
			} else {
				let res: Partial<{ code: string; msg: string; error: string; message: string; popupType: number }> = {}
				try {
					console.log(responseType)
					if (responseType === 'blob') {
						res = JSON.parse(await response.text())
					} else if (responseType === 'arraybuffer') {
						const decoder = new TextDecoder('utf-8')
						const jsonString = decoder.decode(new Uint8Array(response))
						console.log(jsonString)
						res = JSON.parse(jsonString)
					} else {
						res = JSON.parse(response)
					}
				} catch (e) {
					res = { msg: '接口返回数据格式错误！' }
				}
				const { code = '', msg, error, message, popupType } = res
				const fun: Record<string, () => void> = {
					A0230: () => {
						return onTokenRenew(config)
					},
					A0231: () => {
						onResetUserInfo()
					},
					B0325: () => {
						onResetUserInfo()
					}
				}
				// access_token失效续约
				const errorHandler = fun[code ?? '']
				if (errorHandler) {
					return errorHandler()
				} else if (popupType !== 2 && !['B0323', 'G1431'].includes(code)) {
					if (Array.isArray(message)) {
						setError(message.join(','))
					} else {
						setError(msg ?? error ?? '')
					}
				}
			}
			// 超时重试2次后还不行再返回错误数据
			if (err.message && err.message.includes('timeout') && request && method === 'GET') {
				// 将请求方法及url作为key，记录对应请求超时次数
				const key = [method, url].join(':')
				// 重试一次
				reconnection[key] = (reconnection[key] ?? 0) + 1
				if (reconnection[key] <= 2) {
					// 使用上次请求的配置重新请求
					setError(`接口请求请求超时，进行重试: ${reconnection[key]}次！`)
					return service.request(config)
				} else {
					delete reconnection[key]
					setError(`接口3次请求超时、结束请求！`)
				}
			}
		}
		return Promise.reject(err)
	}
)

export default service
