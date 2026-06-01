import React, { createContext, useEffect } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath, ADMIN_BASE_PATH, storageKey } from '@/const'
import { useRoutes, BrowserRouter } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { setToken, setUser, setAddress, User } from '@/store/features/counter'
import { useFavicon, useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import { Modal, ModalFuncProps, Spin } from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import { favicon, basicsRoutes } from './config'
import { loginClose } from '@/utils'
import { RouterContextProps, State, RoutesProps } from './interface'
import Errors from '@/views/error'
import Layouts from '@/components/layouts'
import DynamicRoutes from '@/router/dynamic-routes'
import '@/assets/style/common.scss'
import drawWatermark from '@/utils/watermark'
import { ExclamationCircleFilled } from '@ant-design/icons'
import LinkPrecise from './link-precise'
import { closeLogin } from '@/api/login'
import { decryptData, secretKey } from '@/views/login/components/cross-system/config'
import _ from '@shared/deps/lodash'
import { App } from '@shared/deps/antd'

const RouterContext = createContext<Partial<RouterContextProps> | null>(null)

// 登录白名单
const WHITE_LIST = [toPath('/login')]

const Index: React.FC = () => {
	const { modal } = App.useApp()
	const [target, setTarget] = useSetState({ path: toPath('/'), options: {} })
	const [, setTokenState] = useLocalStorageState(storageKey('shopping-token'))
	const [changeValue, setChangeValue] = useLocalStorageState<any>(storageKey('shopping-change-Value'))
	const searchParams = new URLSearchParams(location.search)
	useFavicon(favicon)
	const dispatch = useDispatch()
	const [state, setState] = useSetState<State>({ loading: false, routes: [{ path: toPath('/*'), element: <Errors /> }] })
	const [user] = useLocalStorageState<User>(storageKey('shopping-user'))
	const [token] = useLocalStorageState(storageKey('shopping-token'))
	const [address] = useLocalStorageState(storageKey('shopping-address'))

	// 设置动态路由
	const setRoutes = (menus: Partial<RoutesProps>[]) => {
		const getModules = (arr: Partial<RoutesProps>[]) => {
			return arr.map(({ path }) => {
				return {
					path,
					element: <Layouts path={path} />
				}
			})
		}

		const list = basicsRoutes.concat(getModules(menus)).concat(state.routes)

		setState({ routes: _.uniqBy(list, 'path') })
	}

	const RouterContextValue = { loading: state.loading, routes: state.routes, setRoutes }

	const Routes = () => useRoutes(state.routes)

	// 请求超时提示
	const setRequestTimeout = () => {
		let time = 60
		const onResetLogin = () => {
			tiosModal.destroy()
			clearInterval(timer)
			loginClose()
		}
		const config: ModalFuncProps = {
			title: '提示',
			icon: <ExclamationCircleOutlined />,
			cancelText: '立即退出',
			okText: '刷新重试',
			onCancel: onResetLogin,
			onOk: () => location.reload()
		}
		const content = (t: number) => `请求超时、 将在${t}秒后退出登录！`
		const tiosModal = modal.confirm({
			...config,
			content: content(time)
		})
		const timer = setInterval(() => {
			if (time) {
				time -= 1
				tiosModal.update({
					...config,
					content: content(time)
				})
			} else {
				onResetLogin()
			}
		}, 1000)
	}

	// 登录状态处理
	const isLoginHandle = () => {
		const { isNewUser, orgName, name, loginDate } = user ?? {}
		dispatch(setToken(token))
		dispatch(setUser(user))
		if (!isNewUser) {
			setState({ loading: true })
			dispatch(setAddress(address))
			DynamicRoutes()
				.then(routes => {
					const watermarkConfig = {
						title: '智能供销云平台',
						orgName,
						userName: name,
						loginDate
					}
					drawWatermark(watermarkConfig)
					if (location.pathname === ADMIN_BASE_PATH || location.pathname === `${ADMIN_BASE_PATH}/`) {
						setTimeout(() => {
							setState({ loading: false })
						}, 2000)
					} else {
						setState({ loading: false })
					}
					setRoutes(routes)
				})
				.catch(err => {
					const key = `cancel all subscriptions and asynchronous tasks in a useEffect cleanup function. Error Component Stack`
					if (err?.code === 'ECONNABORTED') {
						setRequestTimeout()
					} else if (err?.toString().startsWith(key)) {
						console.log(err)
					} else {
						console.log(err)

						// loginClose()
					}
				})
		} else {
			setState({ routes: basicsRoutes })
			if (location.pathname !== toPath('/login')) {
				location.href = `${toPath('/login')}${location.search}`
			}
		}
	}

	useEffect(() => {
		let currentObj = searchParams.get('currentObj')
		let query = ''
		if (currentObj) {
			// 加loading，因为一开始没登陆的时候没有路由，跳转过来会跳404
			setState({ loading: true })
			query = decodeURIComponent(currentObj)
			const decryptedData = decryptData(query, secretKey)
			let value = JSON.parse(decryptedData)
			setChangeValue(value)
			setTarget(value?.target)
			if (value?.target?.path === '/') {
				location.href = toPath('/')
			}
			// location.href = toPath('/')
		}

		if (token) {
			isLoginHandle()
		} else {
			setState({ routes: basicsRoutes })
			setState({ loading: false })
			if (!WHITE_LIST.includes(location.pathname)) {
				currentObj ? (location.href = toPath('/login')) : (location.href = `${toPath('/login')}${location.search}`)
			}
		}
		if (location.pathname === ADMIN_BASE_PATH || location.pathname === `${ADMIN_BASE_PATH}/`) {
			setState({ loading: true })
			setTimeout(() => {
				setState({ loading: false })
			}, 2000)
		}
	}, [])

	useEffect(() => {
		
		if (token && changeValue) {
			// 用户id相同直接跳转
			if (user?.id === changeValue?.user?.userId && target?.path !== '/') {
				const p = btoa(
					encodeURIComponent(
						JSON.stringify({
							to: target?.path,
							options: target?.options
						})
					)
				)
				window.location.href = `${toPath('/url-handler')}?p=${p}`
				// window.open(`url-handler?p=${p}`)
			}
			// 用户id不同才切换登录
			if (changeValue && user?.id !== changeValue?.user?.userId) {
				const tipsModal = modal.info({
					title: '提示',
					icon: <ExclamationCircleFilled />,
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
							tipsModal.destroy()
							dispatch(setToken(null))
							setTokenState(null)
							location.reload()
						})
					}
				})
			}
		}
	}, [target])

	return (
		<RouterContext.Provider value={RouterContextValue}>
			<Spin spinning={state.loading} size="large" tip="正在加载中、请稍候..." style={{ background: '#fff' }}>
				<BrowserRouter>
					<Routes />
				</BrowserRouter>
			</Spin>
		</RouterContext.Provider>
	)
}

export { LinkPrecise, RouterContext }

export default Index
