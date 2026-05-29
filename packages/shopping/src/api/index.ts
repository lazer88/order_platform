import axios, { AxiosError, AxiosRequestHeaders } from '@shared/deps/axios'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { notification } from '@shared/deps/antd'
import { setToken } from '@/store/features/counter'
import store from '@/store'
import { IResponseData } from '@/interface/api'
import { OAUTH } from './request'
import { deepReplace, getCurrentTime } from './utils'

// 缓存全局变量

// 创建服务
const service = axios.create({
	baseURL: `/gateway`,
	timeout: 30000
})

// 错误提示
const notError = (value: string) => {
	notification.error({
		message: '提示',
		description: value,
		placement: 'topRight'
	})
}

// 接口重连次数
const reconnection: { [key: string]: number } = {}

// 退出登录
const closeLogin = (time: number = 3000) => {
	// 处理从其他系统过来 token已经过期后，存一下ChangeValue，清缓存后赋值(不清楚为什么有时候判断ChangeValue有没有值再退出这个逻辑会有问题所以暂时改成这样)
	let ChangeValue = null
	if (localStorage.getItem('shopping-change-Value')) {
		ChangeValue = localStorage.getItem('shopping-change-Value')
	}
	Object.keys(localStorage).map(key => {
		if (/(shopping)/.test(key) && key !== 'shopping-device-key') {
			localStorage.removeItem(key)
		}
	})
	if (ChangeValue) {
		localStorage.setItem('shopping-change-Value', ChangeValue)
	}
	if (location.pathname === toPath('/login')) {
		window.location.reload()
	} else {
		// notError('登录超时、请重新登录')
		// setTimeout(() => {
		// 	window.location.reload()
		// }, time)

		notError('登录超时、请重新登录')
		setTimeout(() => {
			if (location.pathname === toPath('/url-handler')) {
				location.href = `${toPath('/login/url-handler')}${location.search}`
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
		if (config.headers) {
			// 统一注入token
			const headers: AxiosRequestHeaders = config.headers
			if (!headers.Authorization) {
				// 获取token
				const { token } = store.getState().counter
				if (token) {
					const { access, type } = token
					headers.Authorization = `${type.replace(/[a-z]{1}/, e => e.toUpperCase())} ${access}`
				} else {
					headers.Authorization = `Basic ${Authorization[APP_ENV]}`
				}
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
let isRefreshing = false
// 重试队列，每一项将是一个待执行的函数形式
let requests: ((e: string) => void)[] = []

// 响应拦截器
service.interceptors.response.use<{}>(
	({ status, headers, data, config }) => {
		// 请求成功处理器
		// 判断当前请求是否成功
		if (status === 200 && data.code === '00000') {
			// 成功返回解析后的数据
			return data
		}
		if ((status === 200 && config.responseType === 'blob') || config.responseType === 'arraybuffer') {
			return { data, headers }
		}
		if (data.popupType === 1) {
			// 失败（请求成功，业务失败），消息提示
			notError(data.message || data.msg)
		} else if (data.popupType === 2) {
		}
		return Promise.reject(data)
	},
	async (err: AxiosError<IResponseData<any>, any>) => {
		const { config, request } = err
		if (!axios.isCancel(err)) {
			// 请求失败处理器
			const { headers, method, url, responseType } = config
			const { status, response } = request
			const STATUS_CODE_MSG: Record<string, string> = {
				0: '网络异常、请检查网络连接！',
				404: '接口不存在！'
			}
			// 输出错误信息
			if (STATUS_CODE_MSG[status]) {
				notError(STATUS_CODE_MSG[status])
			} else {
				let res: Partial<{ code: string; msg: string; error: string; message: string; popupType: number }> = {}
				try {
					if (responseType === 'blob') {
						res = JSON.parse(await response.text())
					} else if (responseType === 'arraybuffer') {
						const ent = new TextDecoder('utf-8').decode(new Uint8Array(response))
						res = JSON.parse(ent)
					} else {
						res = JSON.parse(response)
					}
					const ERROR_CODE_HANDLER_ENUM: Record<string, () => void | Promise<unknown>> = {
						A0230: async () => {
							// 如果是退出登录，直接退出
							if (url === '/gree-business-order-auth/oauth/logout') {
								closeLogin()
							}
							if (!isRefreshing) {
								isRefreshing = true
								// 获取token
								let token: { refresh: string; type: string } | undefined
								try {
									token = JSON.parse(localStorage.getItem('shopping-token') || '')
								} catch {}
								// const time = await getCurrentTime() || new Date().getTime()
								if (token) {
									let time = new Date().getTime()
									try {
										time = (await getCurrentTime()) || new Date().getTime()
									} catch (err) {
										console.log(err)
									}
									const { refresh, type } = token
									// 清除已经失效的access_token
									const tokenParams = {
										data: {
											grantType: 'refresh_token',
											requestTime: time
										},
										headers: headers ?? {},
										method: 'POST',
										url: `${OAUTH}/token?refreshToken=${refresh}`
									}
									tokenParams.headers.Authorization = `Basic ${Authorization[APP_ENV]}`
									service
										.request(tokenParams)
										.then(({ data: { token_type, access_token, refresh_token } }) => {
											isRefreshing = false
											const token = {
												type: token_type,
												access: access_token,
												refresh: refresh_token,
												time: Date.now()
											}
											// 缓存新的token
											store.dispatch(setToken(token))
											localStorage.setItem('shopping-token', JSON.stringify(token))
											// 刷新页面重新加载请求
											// window.location.reload()
											for (let key of requests) {
												key(`${type.slice(0, 1).toUpperCase()}${type.slice(1)} ${access_token}`)
											}
											// 执行完成后，清空队列
											requests = []
										})
										.catch(() => {
											closeLogin()
										})
								}
							}
							// 不收集token续约失败的错误
							if (!url?.includes(`${OAUTH}/token?refreshToken=`)) {
								const retryOriginalRequest = new Promise(resolve => {
									requests.push((token: string) => {
										// 因为config中的token是旧的，所以刷新token后要将新token传进来
										if (!config.headers) {
											config.headers = {}
										}
										config.headers.Authorization = token
										resolve(service.request(config))
									})
								})
								return retryOriginalRequest
							}
						},
						A0231: closeLogin,
						B0325: closeLogin
					}
					const { code = '', msg = '', error = '', message, popupType } = res
					// access_token失效续约
					if (ERROR_CODE_HANDLER_ENUM[code]) {
						return ERROR_CODE_HANDLER_ENUM[code]()
					} else if (popupType !== 2 && !['B0323', 'G1431'].includes(code)) {
						if (Array.isArray(message)) {
							notError(message.join(','))
						} else {
							notError(msg || error)
						}
					}
				} catch {
					console.log(config)
				}
			}
			// 超时重试2次后还不行再返回错误数据
			if (err.message && err.message.indexOf('timeout') >= 0 && request && method === 'GET') {
				// 将请求方法及url作为key，记录对应请求超时次数
				const key = `${method}${url}`
				// 重试一次
				reconnection[key] ? (reconnection[key] += 1) : (reconnection[key] = 1)
				if (reconnection[key] <= 2) {
					// 使用上次请求的配置重新请求
					notError(`接口请求请求超时，进行重试: ${reconnection[key]}次！`)
					return service.request(config)
				} else {
					delete reconnection[key]
					notError(`接口3次请求超时、结束请求！`)
				}
			}
		}
		return Promise.reject(err)
	}
)

export default service
