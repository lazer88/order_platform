import React, { useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { useDispatch, useSelector } from 'react-redux'
import { StoreState } from '@/store'
import { Badge, Modal, MenuProps, Dropdown, Input, notification, Button, DropdownProps } from '@shared/deps/antd'
import { DownOutlined, ExclamationCircleFilled, FolderOpenTwoTone } from '@ant-design/icons'
import { PurchaseOutlined, ShoppingCartOutlined } from '@/assets/images/icons'
import { closeLogin, getPasswordExpiry, getSystemToken, updatePassword } from '@/api/login'
import { Link } from 'react-router-dom'
import style from './style.module.scss'
import { useSetState } from '@shared/deps/ahooks'
import FormRender, { FormInstance } from '@/components/form-render'
import Drawer from '@/components/drawer-view'
import { getUserDetail } from '@/api/personal'
import { passwordInspect, updatePasswordSchema } from './config'
import { setEncrypt, tagColor } from '@/views/login/config'
import { crossSystem } from '@/utils/common'
import { cx } from '@shared/deps'
import TimeoutLogout from './compoents/timeout-logout'
import PasswordDue from '@shared/src/views/login/compoents/password-due'
import Template from '@/components/template'
import FileAssistant from './compoents/file-assistant'
import Notice from './compoents/notice'

interface FCP {
	className: string
	keywords?: string
	showSearch?: boolean
	hideFileCenter: boolean
	hideCart?: boolean
	hidePurchase?: boolean // 隐藏常购清单
	hideNotice?: boolean
	onSearch?: (e: string) => void
}

const { VITE_APP_ENV } = import.meta.env

export const myChannel = new BroadcastChannel('shopping_channel')

const Index: React.FC<Partial<FCP>> = (props = { hideCart: true }) => {
	const { user, shoppingCartNum, routes, token } = useSelector((store: StoreState) => store.counter)
	const [systemList, setSystemList] = useState<DropdownProps['menu']>({ items: [] })
	// 用户信息
	const [userInfo, setUserInfo] = useState<Record<string, string>>({})
	const [dropShow, setDropShow] = useState(false)

	const formRef = useRef<FormInstance>(null)
	const [state, setState] = useSetState({
		loading: true,
		title: 0,
		open: false,
		okButtonText: '确定',
		schema: {},
		submitLoading: false
	})

	const routeStart = useMemo<{ path: string; label: string } | undefined>(() => {
		const [start] = routes.filter(item => item.path !== '/home')
		return start
	}, [routes])

	// 获取用户信息
	const getUserInfo = () => {
		getUserDetail(user.id ?? 0)
			.then(({ data }) => {
				setUserInfo(data)
				// onOpenUpdatePassword()
			})
			.finally(() => {
				setState({ loading: false })
			})
	}

	// 关闭抽屉
	const onCloseDrawer = () => {
		formRef.current?.resetFields()
		setState({ open: false, okButtonText: '确定' })
	}

	// 修改密码
	const setPassword = () => {
		const schema = updatePasswordSchema(formRef, user.name ?? '')
		setState({ title: 1, open: true, schema })
	}

	// 提交信息
	const onSubmit = () => {
		formRef.current
			?.validateFields()
			.then(values => {
				setState({ submitLoading: true })
				const { id } = user
				// 加密
				const { oldPassword, newPassword: newPasswordDefault, newPasswordConfirm, ...obj } = values
				const newPassword = setEncrypt(newPasswordDefault)
				const params = {
					id,
					oldPassword: setEncrypt(oldPassword),
					newPassword,
					newPasswordConfirm: newPassword,
					updatePasswordType: 1,
					...obj
				}
				// const params = {
				// 	id,
				// 	...values
				// }
				updatePassword(params)
					.then(() => {
						notification.success({ message: '提示', description: '修改密码成功、3秒后自动退出系统' })
						setTimeout(() => {
							Object.keys(localStorage)
								.filter(key => /(shopping)/.test(key) && key !== 'shopping-device-key')
								.map(key => {
									localStorage.removeItem(key)
									// sessionStorage.removeItem(key)
								})
							location.reload()
						}, 3000)
						// getUserInfo()
						onCloseDrawer()
					})
					.finally(() => {
						setState({ submitLoading: false })
					})
			})
			.catch(() => {})
	}

	const clearUserInfo = () => {
		return new Promise<void>((resolve, reject) => {
			closeLogin()
				.then(() => {
					myChannel.postMessage('退出登录')
					Object.keys(localStorage).map(key => {
						if (/(shopping)/.test(key) && key !== 'shopping-device-key') {
							localStorage.removeItem(key)
						}
					})
					location.reload()
					// 清空用户路由权限
					// setRoutes([])
					// 清空菜单
					// dispatch(setMenus([]))
					// 回到主页
					window.location.href = toPath('/')
					resolve()
				})
				.catch(() => {
					reject()
				})
		})
	}

	// 退出登录
	const logOut = () => {
		Modal.confirm({
			title: '提示',
			icon: <ExclamationCircleFilled />,
			content: '请确定退出当前系统？',
			cancelText: '取消',
			okText: '确定',
			onOk: clearUserInfo
			// onOk() {
			// 	return new Promise((resolve, reject) => {
			// 		closeLogin()
			// 			.then(() => {
			// 				Object.keys(localStorage).map(key => {
			// 					if (/(shopping)/.test(key)) {
			// 						localStorage.removeItem(key)
			// 					}
			// 				})
			// 				location.reload()
			// 			})
			// 			.catch(() => {
			// 				reject()
			// 			})
			// 	})
			// }
		})
	}
	const items: MenuProps['items'] = [
		...(routeStart
			? [
					{
						label: (
							<Link to={routeStart.path} target="order">
								{routeStart.label.split('-').pop()}
							</Link>
						),
						key: '1'
					}
			  ]
			: []),
		{
			label: <div onClick={setPassword}>修改密码</div>,
			key: '2'
		},
		{
			label: '退出登录',
			key: '5',
			onClick: logOut
		}
	]

	const openSystem = async (type: 'crm' | 'oms' | 'orderMall') => {
		// 2 - 客户管理系统 3 - 管理端 4 - 客户端
		let tenantId = type === 'crm' ? 2 : 3
		let params = {
			user: {
				...user,
				userId: user?.id,
				username: user?.name,
				token_type: token?.type,
				refresh_token: token?.refresh,
				access_token: token?.access
			}
		}
		if (type === 'crm') {
			const systemToken = await getSystemToken(tenantId)
			params.user = systemToken.data
		}
		crossSystem(type, params.user, { path: `/` })
	}

	const endSystemList = () => {
		let list: DropdownProps['menu'] = {
			items: [
				...(user?.tenantIds?.includes('2')
					? [{ key: '1', label: '客户资源管理系统', onClick: () => openSystem('crm') }]
					: []),
				...(user?.tenantIds?.includes('3')
					? [{ key: '2', label: '智能供销云平台-管理端', onClick: () => openSystem('oms') }]
					: [])
			]
		}
		// if(user?.tenantIds?.includes('2')){
		// 	list.items?.push(
		// 		{
		// 			label: (
		// 				<span onClick={() => openSystem('crm')}>
		// 					客户资源管理系统
		// 				</span>
		// 			),
		// 			key: 1
		// 		},
		// 	)
		// }
		// if(user?.tenantIds?.includes('3')){
		// 	list.items?.push(
		// 		{
		// 			label: (
		// 				<span onClick={() => openSystem('oms')}>
		// 					智能供销云平台-管理端
		// 				</span>
		// 			),
		// 			key: 2
		// 		},
		// 	)
		// }
		setSystemList(list)
	}

	useEffect(() => {
		endSystemList()
		getUserInfo()
	}, [])

	return (
		<header className={cx(style.header, props.className)}>
			<TimeoutLogout></TimeoutLogout>
			<div className="contenter">
				<span style={{ display: 'flex', alignItems: 'center' }}>
					<Link to={toPath('/')} target="home">
						<span className="logo">
							<span className={'dropbg'}>
								<svg width="24" height="20" viewBox="0 0 24 20" fill="currentColor">
									<path
										fillRule="evenodd"
										clipRule="evenodd"
										d="M23.4391 6.94486C21.8745 2.92101 17.3284 0 12.0148 0C5.37269 0 0 4.50074 0 10.0149C0 13.4426 2.09594 16.4829 5.28413 18.2712L10.5387 6.94486H23.4391Z"
									/>
									<path
										fillRule="evenodd"
										clipRule="evenodd"
										d="M12.0146 19.9992C18.6272 19.9992 23.9999 15.4984 23.9999 10.0141C23.9999 9.567 23.9703 9.14971 23.9113 8.73242H10.332L10.1844 9.1199C14.1696 10.0141 12.1327 13.4716 9.18066 19.7011C10.0958 19.88 11.0404 19.9992 12.0146 19.9992"
									/>
								</svg>
								{/* <span className="project-name">订货商城</span> */}
								<span className="project-name">智能供销云平台</span>
							</span>
						</span>
					</Link>
					<Dropdown
						menu={systemList}
						placement="bottom"
						arrow
						overlayStyle={{ minWidth: 70 }}
						// trigger={['click']}
						onOpenChange={visible => setDropShow(visible)}
						disabled={systemList?.items?.length === 0}
						overlayClassName={'popcascc'}
					>
						<span className="iconbg">
							<svg
								width="20"
								height="20"
								viewBox="0 0 16 16"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M2.52578 6.70132H13.4752C13.7614 6.70132 13.9016 6.26914 13.6954 6.02234L10.5728 2.3169C10.3712 2.07706 10.0351 2.25318 10.0351 2.60078V4.73274C10.0351 4.94941 9.89378 5.12669 9.71766 5.12669H2.52578C2.34966 5.12669 2.2083 5.30281 2.2083 5.52064V6.30853C2.2083 6.52521 2.34966 6.70248 2.52578 6.70248V6.70132ZM13.4752 9.29791H2.52578C2.23958 9.29791 2.09822 9.7301 2.30563 9.9769L5.42825 13.6835C5.6287 13.9222 5.96472 13.7449 5.96472 13.3985V11.2677C5.96472 11.051 6.10724 10.8737 6.28335 10.8737H13.4764C13.6525 10.8737 13.7939 10.6976 13.7939 10.4798V9.69186C13.7927 9.47519 13.6502 9.29791 13.4752 9.29791Z"
									fill="#503FA6"
								/>
							</svg>
						</span>
					</Dropdown>

					{tagColor?.[VITE_APP_ENV || ''] ? (
						<div>
							<div className="textag" style={{ backgroundColor: tagColor?.[VITE_APP_ENV || '']?.color }}>
								{tagColor?.[VITE_APP_ENV || '']?.text}
							</div>
						</div>
					) : (
						<></>
					)}
				</span>

				{props.showSearch && (
					<Input.Search
						className="search-input"
						defaultValue={props.keywords}
						allowClear
						placeholder="请输入商品分类/名称/型号/编码"
						enterButton="搜索"
						maxLength={100}
						onSearch={props.onSearch}
					/>
				)}
				<div className="operate-content">
					<Template open={!props.hideFileCenter}>
						<FileAssistant />
					</Template>
					<Template open={!props.hidePurchase}>
						<Link to={toPath('/purchase-list')} target="purchase-list">
							<Button type="link" size="small" icon={<PurchaseOutlined />}>
								常购清单
							</Button>
						</Link>
					</Template>
					<Template open={!props.hideCart}>
						<Badge className="operate-item" count={shoppingCartNum} size="small">
							<Link to={toPath('/shopping-cart')} target="shopping-cart">
								<Button type="link" size="small" icon={<ShoppingCartOutlined />}>
									购物车
								</Button>
							</Link>
						</Badge>
					</Template>
					<Template open={!props.hideNotice}>
						<Notice />
					</Template>
					<Dropdown menu={{ items }} placement="bottom" arrow overlayStyle={{ minWidth: 70 }}>
						<div className="operate-item">
							<Link to={routeStart?.path ?? ''} target="order">
								<span className="icon">{(user.nickname || user.name)?.charAt(0).toUpperCase()}</span>
								<span className="name">{user.nickname || user.name}</span>
								<DownOutlined />
							</Link>
						</div>
					</Dropdown>
				</div>
				<Drawer
					title={'修改密码'}
					open={state.open}
					footer={[
						{ label: '取消', type: 'primary', ghost: true, onClick: onCloseDrawer },
						{ label: state.okButtonText, type: 'primary', onClick: onSubmit }
					]}
					loading={state.submitLoading}
					onClose={onCloseDrawer}
					onDetermine={onSubmit}
				>
					<FormRender
						ref={formRef}
						className={style.form}
						schema={state.schema}
						widgets={{ passwordInspect }}
					/>
				</Drawer>
			</div>
			<PasswordDue
				getPasswordExpiry={getPasswordExpiry}
				setPasswordOpen={setPassword}
				loginType="shopping"
			></PasswordDue>
		</header>
	)
}

export default Index
