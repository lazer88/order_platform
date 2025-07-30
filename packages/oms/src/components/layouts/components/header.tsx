import React, { useEffect, useState } from '@shared/deps/react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useLocalStorageState } from '@shared/deps/ahooks'
import { Dropdown, DropdownProps, Modal } from '@shared/deps/antd'
import { UserOutlined, DownOutlined, ExclamationCircleFilled } from '@ant-design/icons'
import { StoreState } from '@/store'
import { closeLogin, getPasswordExpiry, getSystemToken } from '@/api/login'
import { setLayoutsLoading } from '@/store/features/counter'
import { crossSystem } from '@/utils'
import style from '@/components/layouts/style.module.scss'
import TimeoutLogout from './timeout-logout'
import PasswordDue from '@shared/src/views/login/compoents/password-due'

type FCP = {
	setRoutes: Function
}

const { VITE_APP_ENV } = import.meta.env

export const myChannel = new BroadcastChannel('oms_channel')

const Index: React.FC<Partial<FCP>> = props => {
	const navigate = useNavigate()
	const [modalApi, context] = Modal.useModal()
	const { user, routes, token } = useSelector((store: StoreState) => store.counter)
	const [submenu] = useLocalStorageState<{ path: string; state: object }[]>('oms-sub-menu', { defaultValue: [] })
	const [dropShow, setDropShow] = useState(false)
	const [systemList, setSystemList] = useState<DropdownProps['menu']>({ items: [] })
	const tagColor: { [key: string]: { color: string; text: string } } = {
		dev: {
			color: '#6d55ff',
			text: '开发'
		},
		qa: {
			color: '#2fae97',
			text: '测试'
		},
		uat: {
			color: '#e67a16',
			text: '预生产'
		}
	}

	const dispatch = useDispatch()

	const clearUserInfo = () => {
		return new Promise<void>((resolve, reject) => {
			dispatch(setLayoutsLoading(true))
			closeLogin()
				.then(() => {
					myChannel.postMessage('退出登录')
					Object.keys(localStorage).map(key => {
						if (/oms/.test(key) && key !== 'oms-device-key') {
							localStorage.removeItem(key)
						}
					})
					location.reload()
					// 清除本地缓存
					// localStorage.clear()
					// 清空用户路由权限
					// props?.setRoutes([])
					// 清空菜单
					// dispatch(setMenus([]))
					// 回到主页
					// window.location.reload()
					window.location.href = '/admin/login'
					// dispatch(setLayoutsLoading(false))
					resolve()
				})
				.catch(() => {
					reject()
				})
		})
	}

	// 退出登录
	const logOut = () => {
		modalApi.confirm({
			title: '提示',
			icon: <ExclamationCircleFilled />,
            content: '请确定退出当前系统？',
            styles: {
                content: {
                    padding: '20px 24px'
                }
            },
			cancelText: '取消',
			okText: '确定',
			onOk: clearUserInfo
			// onOk() {
			// 	return new Promise((resolve, reject) => {
			// 		closeLogin()
			// 			.then(() => {
			// 				Object.keys(localStorage).map(key => {
			// 					if (/oms/.test(key)) {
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

	const menu: DropdownProps['menu'] = {
		items: [
			{
				label: (
					<Link to="/admin/personal" state={{ setPassword: true }}>
						修改密码
					</Link>
				),
				key: '1'
			},
			{
				label: <Link to="/admin/personal">个人中心</Link>,
				key: '2'
			},
			{
				label: '退出登录',
				key: '3',
				onClick: logOut
			}
		]
	}

	const openSystem = async (type: 'crm' | 'oms' | 'orderMall') => {
		// 2 - 客户管理系统 3 - 管理端 4 - 客户端
		let tenantId = type === 'crm' ? 2 : 4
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
		crossSystem(type, params.user, {
			path: type === 'oms' ? '/admin/' : `/`
		})
	}

	const endSystemList = () => {
		let list: DropdownProps['menu'] = {
			items: [
				...(user?.tenantIds?.includes('2')
					? [{ key: '1', label: '客户资源管理系统', onClick: () => openSystem('crm') }]
					: []),
				...(user?.tenantIds?.includes('4')
					? [{ key: '2', label: '智能供销云平台-客户端', onClick: () => openSystem('orderMall') }]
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
		// if(user?.tenantIds?.includes('4')){
		// 	list.items?.push(
		// 		{
		// 			label: (
		// 				<span onClick={() => openSystem('orderMall')}>
		// 					智能供销云平台-客户端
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
	}, [])

	return (
		<section className={style.header}>
			<div className="logo" style={{ display: 'flex', alignItems: 'center', height: '100%', color: 'white' }}>
				<TimeoutLogout></TimeoutLogout>
				<Link
					to={`/admin${routes?.[0]?.path}`}
					state={submenu?.find(e => e.path === routes?.[0]?.path)?.state}
					style={{ display: 'flex', alignItems: 'center', color: 'white' }}
				>
					<span className={'dropbg'}>
						<svg width="24" height="20" viewBox="0 0 24 20" fill="currentColor">
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M23.4391 6.94486C21.8745 2.92101 17.3284 0 12.0148 0C5.37269 0 0 4.50074 0 10.0149C0 13.4426 2.09594 16.4829 5.28413 18.2712L10.5387 6.94486H23.4391Z"
							></path>
							<path
								fillRule="evenodd"
								clipRule="evenodd"
								d="M12.0145 19.9992C18.627 19.9992 23.9997 15.4984 23.9997 10.0141C23.9997 9.567 23.9702 9.14971 23.9112 8.73242H10.3318L10.1842 9.1199C14.1695 10.0141 12.1326 13.4716 9.18054 19.7011C10.0957 19.88 11.0403 19.9992 12.0145 19.9992Z"
							></path>
						</svg>
						{/* <span className="name" style={{ marginLeft: 12, fontSize: 18, marginRight: 4 }}>
								订单管理系统
							</span> */}
						<span className="name" style={{ marginLeft: 12, fontSize: 18 }}>
							智能供销云平台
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
					overlayClassName={'popcascc'}
					disabled={systemList?.items?.length === 0}
				>
					<span className="iconbg">
						<svg width="20" height="20" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
							<path
								d="M2.52581 6.70132H13.4753C13.7615 6.70132 13.9017 6.26914 13.6954 6.02234L10.5728 2.3169C10.3712 2.07706 10.0352 2.25318 10.0352 2.60078V4.73274C10.0352 4.94941 9.89381 5.12669 9.71769 5.12669H2.52581C2.34969 5.12669 2.20833 5.30281 2.20833 5.52064V6.30853C2.20833 6.52521 2.34969 6.70248 2.52581 6.70248V6.70132ZM13.4753 9.29791H2.52581C2.23961 9.29791 2.09825 9.7301 2.30566 9.9769L5.42828 13.6835C5.62873 13.9222 5.96475 13.7449 5.96475 13.3985V11.2677C5.96475 11.051 6.10727 10.8737 6.28338 10.8737H13.4764C13.6525 10.8737 13.7939 10.6976 13.7939 10.4798V9.69186C13.7927 9.47519 13.6502 9.29791 13.4753 9.29791Z"
								fill="white"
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
			</div>

			<div className="header-right">
				{context}
				<Dropdown menu={menu} placement="bottom" arrow overlayStyle={{ minWidth: 70 }}>
					<div style={{ lineHeight: '18px', fontSize: 14, color: 'white', cursor: 'pointer' }}>
						<UserOutlined size={16} />
						<span style={{ marginLeft: 8 }}>{user?.nickname || user?.name}</span>
						<DownOutlined />
					</div>
				</Dropdown>
			</div>
			<PasswordDue getPasswordExpiry={getPasswordExpiry} loginType='oms'></PasswordDue>
		</section>
	)
}

export default React.memo(Index)
