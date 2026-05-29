import React, { useEffect, lazy, useRef } from '@shared/deps/react'
import { BrowserRouter, useRoutes } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { Modal, Spin, theme } from '@shared/deps/antd'
import { setHashId, setToken, setUser, setAddress, User, setLayoutsLoading } from '@/store/features/counter'
import { useFavicon, useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import { ExclamationCircleFilled } from '@ant-design/icons'
import { closeLogin } from '@/api/login'
import { decryptData, secretKey } from '@/views/login/components/cross-system/config'
import { getDynamicRoutes } from './utils'
import { favicon, RouterContext, UrlHandler } from './config'
import { State, Routes } from './interface'
import Layouts from '@/components/layouts'
import Suspenses from '@/components/suspense'
import Login from '@/views/login'
import drawWatermark from '@/utils/watermark'
import '@/assets/style/common.scss'
import Template from '@/components/template'
import { App } from '@shared/deps/antd'
import { ADMIN_BASE_PATH, toAdminPath } from '@/const'

const Index: React.FC = () => {
	const { modal } = App.useApp()
	const [target, setTarget] = useSetState({
		path: '/',
		options: {}
	})
	const searchParams = new URLSearchParams(location.search)
	useFavicon(favicon)
	const dispatch = useDispatch()
	const timeRef = useRef<HTMLSpanElement>(null)
	const { hashId } = theme.useToken()
	const [state, setState] = useSetState<Partial<State>>({ loading: false, open: false, routes: [] })
	const [user] = useLocalStorageState<User>('oms-user')
	const [token, setTokenState] = useLocalStorageState('oms-token')
	const [address] = useLocalStorageState('oms-address')
	const [changeValue, setChangeValue] = useLocalStorageState<any>('oms-change-Value')
	const Error = lazy(() => import('@/views/error'))

	// 设置动态路由
	const setRoutes = (menus: Partial<Routes>[]) => {
		const getModules = (arr: Partial<Routes>[]) => {
			return arr.map(({ path }) => {
				return {
					path,
					element: <Layouts path={path} setRoutes={setRoutes} />
				}
			})
		}
		setState({ routes: getModules(menus) })
	}

	// 基础路由
	const basicsRoutes = [
		{
			path: '/*',
			element: (
				<Suspenses>
					<Error />
				</Suspenses>
			)
		},
		{
			path: toAdminPath('/login'),
			element: <Login setRoutes={setRoutes} />
		},
		{
			path: toAdminPath('/url-handler'), // url重定向、将search参数转state'
			element: (
				<Suspenses>
					<UrlHandler />
				</Suspenses>
			)
		}
	]

	const Routes = () =>
		useRoutes([
			...basicsRoutes,
			...(state?.routes?.map(e => {
				return {
					...e,
					path: toAdminPath(e.path)
				}
			}) ?? [])
		])

	// 清除本地缓存
	const resetLogin = () => {
		Object.keys(localStorage).map(key => {
			if (/oms/.test(key) && key !== 'oms-device-key') {
				localStorage.removeItem(key)
			}
		})
		location.href = location.pathname
	}

	// 登录状态处理
	const isLoginHandle = () => {
		const { isNewUser, orgName, name, loginDate } = user ?? {}
		dispatch(setHashId(hashId))
		dispatch(setToken(token))
		dispatch(setUser(user))
		if (!isNewUser) {
			setState({ loading: true })
			dispatch(setAddress(address))
			getDynamicRoutes()
				.then(routes => {
					const { pathname } = location
					const watermarkConfig = {
						title: '智能供销云平台',
						orgName,
						userName: name,
						loginDate
					}
					drawWatermark(watermarkConfig)
					setRoutes(routes)
					setState({ loading: false })
					// 顶层页面时跳转菜单树下第一个菜单
					if (pathname === ADMIN_BASE_PATH || pathname === `${ADMIN_BASE_PATH}/`) {
						routes[0].path
							? (location.href = toAdminPath(routes[0].path))
							: (location.href = toAdminPath('/login'))
						dispatch(setLayoutsLoading(true))
						setTimeout(() => {
							dispatch(setLayoutsLoading(false))
						}, 200)
					}
					// 用户id不同才切换登录
					if (changeValue && user?.id !== changeValue?.user?.userId) {
						const tipsModal = modal.info({
							title: '提示',
							icon: <ExclamationCircleFilled color='red'/>,
							content: (
								<>
									<div>已经切换登录账号，请刷新页面！</div>
									<div style={{ color: 'red' }}>点击继续刷新页面</div>
								</>
							),
							// cancelText: '取消',
							okText: '继续',
							onOk: () => {
								closeLogin().then(() => {
									// dispatch(setRoutes([]))
									tipsModal.destroy()

									dispatch(setToken(null))
									setTokenState(null)

									location.href = toAdminPath('/login')
								})
							}
						})
					}
				})
				.catch(err => {
					if (err?.code === 'ECONNABORTED') {
						let time = 60
						const timer = setInterval(() => {
							if (time) {
								if (timeRef.current) {
									time -= 1
									timeRef.current.innerText = time.toString()
								}
							} else {
								clearInterval(timer)
								resetLogin()
							}
						}, 1000)
						setState({ open: true })
					} else {
						resetLogin()
					}
				})
		} else {
			const { pathname } = location
			if (pathname !== toAdminPath('/login')) {
				location.href = `${toAdminPath('/login')}${location.search}`
			}
		}
	}

	useEffect(() => {
		dispatch(setLayoutsLoading(true))
		let currentObj = searchParams.get('currentObj')
		let query = ''
		if (currentObj) {
			query = decodeURIComponent(currentObj)
			const decryptedData = decryptData(query, secretKey)
			let value = JSON.parse(decryptedData)
			setChangeValue(value)
			setTarget(value?.target)
			if (value?.target?.path === '/') {
				location.href = `${ADMIN_BASE_PATH}/`
			}
		}
		if (token) {
			isLoginHandle()
		} else {
			const { pathname } = location
			if (pathname !== toAdminPath('/login')) {
				currentObj
					? (location.href = toAdminPath('/login'))
					: (location.href = `${toAdminPath('/login')}${location.search}`)
			}
			dispatch(setLayoutsLoading(false))
		}
	}, [])

	useEffect(() => {
		const originPath = [ADMIN_BASE_PATH, `${ADMIN_BASE_PATH}/`, '/']
		if (token && changeValue) {
			if (!originPath.includes(target?.path) && user?.id === changeValue?.user?.userId) {
				const p = btoa(
					encodeURIComponent(
						JSON.stringify({
							to: target?.path,
							options: target?.options
						})
					)
				)
				window.location.href = `${toAdminPath('/url-handler')}?p=${p}`
			}
		}
	}, [target])
	return (
		<RouterContext.Provider value={{ loading: state.loading, routes: state.routes, setRoutes }}>
			<Spin spinning={state.loading} size="large" tip={'加载中、请稍候...'}>
				<Template open={!state.loading}>
					<BrowserRouter>
						<Routes />
					</BrowserRouter>
				</Template>
			</Spin>
			<Modal
				title="提示"
				open={state.open}
				cancelText="立即退出"
				okText="刷新重试"
				onCancel={resetLogin}
				onOk={() => location.reload()}
			>
				<div style={{ padding: '30px 0' }}>
					请求超时、 将在<span ref={timeRef}>60</span>秒退出登录！
				</div>
			</Modal>
		</RouterContext.Provider>
	)
}

export type { Routes }

export { RouterContext, getDynamicRoutes }

export default Index
