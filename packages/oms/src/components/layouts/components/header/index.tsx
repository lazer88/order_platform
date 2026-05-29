import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useLocalStorageState } from '@shared/deps/ahooks'
import { Dropdown, DropdownProps, Modal, Space, Typography } from '@shared/deps/antd'
import { UserOutlined, DownOutlined, ExclamationCircleFilled } from '@ant-design/icons'
import { StoreState } from '@/store'
import { closeLogin, getPasswordExpiry, getSystemToken } from '@/api/login'
import { setLayoutsLoading } from '@/store/features/counter'
import { crossSystem } from '@/utils/common'
import { APP_CHANNEL, APP_TAG_CONFIG } from './config'
import TimeoutLogout from './components/timeout-logout'
import PasswordDue from '@shared/src/views/login/compoents/password-due'
import FileAssistant from './components/file-assistant'
import Notice from './components/notice'
import style from '@/components/layouts/style.module.scss'

type FCP = {
	setRoutes: Function
}

const Index: React.FC<Partial<FCP>> = props => {
	const [modalApi, modalContext] = Modal.useModal()
	const { user, routes, token } = useSelector((store: StoreState) => store.counter)
	const [submenu] = useLocalStorageState<{ path: string; state: object }[]>('oms-sub-menu', { defaultValue: [] })
	const [dropShow, setDropShow] = useState(false)
	const [systemList, setSystemList] = useState<DropdownProps['menu']>({ items: [] })

	const dispatch = useDispatch()

	const appTag = useMemo(() => {
		const { VITE_APP_ENV } = import.meta.env
		if (APP_TAG_CONFIG[VITE_APP_ENV]) {
			const { color, text } = APP_TAG_CONFIG[VITE_APP_ENV]
			return (
				<div>
					<div className="textag" style={{ backgroundColor: color }}>
						{text}
					</div>
				</div>
			)
		}
		return null
	}, [])

	const clearUserInfo = () => {
		return new Promise<void>((resolve, reject) => {
			dispatch(setLayoutsLoading(true))
			closeLogin()
				.then(() => {
					APP_CHANNEL.postMessage('退出登录')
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
					window.location.href = toAdminPath('/login')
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
					<Link to={toAdminPath('/personal')} state={{ setPassword: true }}>
						修改密码
					</Link>
				),
				key: '1'
			},
			{
				label: <Link to={toAdminPath('/personal')}>个人中心</Link>,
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
					to={`${ADMIN_BASE_PATH}${routes?.[0]?.path}`}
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
				{appTag}
			</div>

			<div className="header-right">
				{modalContext}
				<Space size={32}>
					<Space>
						<FileAssistant />
						<Notice />
					</Space>
					<Dropdown menu={menu} placement="bottom" arrow overlayStyle={{ minWidth: 70 }}>
						<div
							style={{
								display: 'flex',
								alignItems: 'center',
								gap: 8,
								lineHeight: '18px',
								fontSize: 14,
								color: 'white',
								cursor: 'pointer'
							}}
						>
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="28"
								height="28"
								viewBox="0 0 28 28"
								fill="none"
								data-insp-path="/Users/ravenz/Desktop/gitlab/gree-crm/src/components/layouts/header/index.tsx:27:3:svg"
							>
								<circle
									cx="14"
									cy="14"
									r="14"
									fill="white"
									data-insp-path="/Users/ravenz/Desktop/gitlab/gree-crm/src/components/layouts/header/index.tsx:28:4:circle"
								></circle>
								<mask
									id="mask0_6116_30426"
									maskUnits="userSpaceOnUse"
									x="0"
									y="0"
									width="28"
									height="28"
									data-insp-path="/Users/ravenz/Desktop/gitlab/gree-crm/src/components/layouts/header/index.tsx:29:4:mask"
									style={{ maskType: 'luminance' }}
								>
									<circle
										cx="14"
										cy="14"
										r="14"
										fill="white"
										data-insp-path="/Users/ravenz/Desktop/gitlab/gree-crm/src/components/layouts/header/index.tsx:38:5:circle"
									></circle>
								</mask>
								<g
									mask="url(#mask0_6116_30426)"
									data-insp-path="/Users/ravenz/Desktop/gitlab/gree-crm/src/components/layouts/header/index.tsx:40:4:g"
								>
									<path
										d="M13.895 6C14.3202 6 14.7417 6.0519 15.1596 6.15569C15.5774 6.25948 15.9697 6.3992 16.3362 6.57485C16.7027 6.7505 17.029 6.9501 17.3149 7.17365C17.6008 7.39721 17.8244 7.62076 17.9857 7.84431C18.3669 8.35529 18.6454 8.91816 18.8214 9.53293C18.9973 10.1477 19.1219 10.7345 19.1953 11.2934C19.2686 11.9321 19.3052 12.5788 19.3052 13.2335C19.4079 13.3134 19.4885 13.4172 19.5471 13.5449C19.6058 13.6567 19.6534 13.8004 19.6901 13.976C19.7267 14.1517 19.7304 14.3673 19.7011 14.6228C19.6718 14.9581 19.6095 15.2255 19.5141 15.4251C19.4188 15.6248 19.3125 15.7804 19.1953 15.8922C19.0633 16.02 18.924 16.1078 18.7774 16.1557C18.7041 16.4271 18.6308 16.6826 18.5575 16.9222C18.4842 17.1297 18.3998 17.3333 18.3045 17.5329C18.2092 17.7325 18.1029 17.8882 17.9857 18C17.7071 18.2395 17.4798 18.4431 17.3039 18.6108C17.1279 18.7784 17.0106 19.0619 16.952 19.4611C16.908 19.7006 16.8933 19.9441 16.908 20.1916C16.9227 20.4391 16.985 20.6866 17.0949 20.9341C17.2049 21.1816 17.3735 21.4172 17.6008 21.6407C17.828 21.8643 18.1469 22.0639 18.5575 22.2395C18.924 22.3992 19.3235 22.5429 19.7561 22.6707C20.1886 22.7984 20.6101 22.9461 21.0207 23.1138C21.4312 23.2814 21.7941 23.489 22.1093 23.7365C22.4245 23.984 22.6481 24.3234 22.7801 24.7545C22.8534 25.01 22.9084 25.3253 22.945 25.7006C22.9817 26.0758 23 26.4551 23 26.8383C23 27.2216 22.9743 27.5808 22.923 27.9162C22.8717 28.2515 22.7947 28.507 22.6921 28.6826C22.6188 28.7944 22.4099 28.9062 22.0653 29.018C21.7208 29.1297 21.2956 29.2375 20.7897 29.3413C20.2839 29.4451 19.7194 29.5369 19.0963 29.6168C18.4732 29.6966 17.8464 29.7645 17.2159 29.8204C16.5854 29.8762 15.9806 29.9202 15.4015 29.9521C14.8224 29.984 14.3202 30 13.895 30C13.4698 30 12.975 29.984 12.4105 29.9521C11.846 29.9202 11.2632 29.8762 10.6621 29.8204C10.0609 29.7645 9.46346 29.7006 8.86966 29.6287C8.27586 29.5569 7.73703 29.481 7.25319 29.4012C6.76935 29.3214 6.35882 29.2415 6.0216 29.1617C5.68438 29.0818 5.47178 29.002 5.38381 28.9222C5.23719 28.7944 5.12356 28.4032 5.04292 27.7485C4.96228 27.0938 4.99527 26.2475 5.14189 25.2096C5.2152 24.6188 5.43146 24.1677 5.79067 23.8563C6.14989 23.5449 6.56775 23.2974 7.04426 23.1138C7.52077 22.9301 8.01561 22.7665 8.52877 22.6228C9.04193 22.479 9.49645 22.2715 9.89232 22C10.2002 21.7924 10.4348 21.5928 10.5961 21.4012C10.7574 21.2096 10.8747 21.018 10.948 20.8264C11.0213 20.6347 11.0579 20.4351 11.0579 20.2276C11.0579 20.02 11.0506 19.7884 11.0359 19.5329C11.0066 19.1657 10.8893 18.8743 10.6841 18.6587C10.4788 18.4431 10.2515 18.2236 10.0023 18C9.88499 17.8882 9.78236 17.7325 9.69439 17.5329C9.60642 17.3333 9.52578 17.1297 9.45247 16.9222C9.37916 16.6826 9.30585 16.4272 9.23254 16.1557C9.12991 16.1238 9.02727 16.0679 8.92464 15.988C8.83667 15.9082 8.74137 15.7964 8.63874 15.6527C8.5361 15.509 8.44813 15.3014 8.37482 15.0299C8.28685 14.7585 8.25386 14.511 8.27586 14.2874C8.29785 14.0639 8.33817 13.8723 8.39682 13.7126C8.45546 13.5369 8.55077 13.3693 8.68272 13.2096C8.66806 12.6028 8.69738 11.996 8.77069 11.3892C8.82934 10.8783 8.93564 10.3274 9.08959 9.73653C9.24354 9.14571 9.47446 8.61877 9.78236 8.15569C10.0609 7.70859 10.3725 7.34531 10.7171 7.06587C11.0616 6.78643 11.4135 6.56687 11.7727 6.40719C12.1319 6.24751 12.4911 6.13973 12.8503 6.08384C13.2096 6.02795 13.5578 6 13.895 6L13.895 6Z"
										fill="#BFBFBF"
										data-insp-path="/Users/ravenz/Desktop/gitlab/gree-crm/src/components/layouts/header/index.tsx:41:5:path"
									></path>
								</g>
							</svg>
							<span>{user?.nickname || user?.name}</span>
							<DownOutlined />
						</div>
					</Dropdown>
				</Space>
			</div>
			<PasswordDue getPasswordExpiry={getPasswordExpiry} loginType="oms"></PasswordDue>
		</section>
	)
}

export default React.memo(Index)
