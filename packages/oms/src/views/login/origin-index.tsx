import { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { ADMIN_BASE_PATH, toAdminPath, stripAdminPath, storageKey, clearOmsStorage } from '@/const'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import { Form, FormInstance, Modal, Spin, Tabs, TabsProps, message } from '@shared/deps/antd'
import { getAddress } from '@/api/request'
import { setUser, setToken, CounterState, User, setAddress } from '@/store/features/counter'
import { getCaptcha, sendSmsCode, retrievePassword, login, updatePassword, closeLogin, twoFactorBindPhoneNumber } from '@/api/login'
import { Routes, getDynamicRoutes } from '@/router'
import {
	regexp,
	setEncrypt,
	tagColor,
	guid,
	ISendType,
	CodeObject
} from './config'
import modules from './index.module.scss'
import drawWatermark from '@/utils/watermark'
import lodash from '@shared/deps/lodash'
import FirstLogin from './components/first-login'
import ForgetPassword from './components/forget-password'
import PasswordLogin from './components/password-login'
import PhoneCodeLogin from './components/phone-code-login'
import BindPhone from './components/bind-phone'
import { getCurrentTime } from '@/api/utils'
import Icon from '@/assets/images/login/icon.svg'
import FailModal from './components/fail-modal'
import SmsLogin from './components/sms-login'
import PrivacyPolicy from './components/privacy-policy'
import { getSession } from '@/utils/common'

type AddressProps = {
	code: number
	name: string
	children?: AddressProps[]
}

const { VITE_APP_ENV } = import.meta.env

export default (props: { setRoutes: (e: Partial<Routes>[]) => void }) => {
	const [loading, setLoading] = useState<boolean>(true)
	// 是否首次登录
	const [isFirstLogin, setIsFirstLogin] = useState(false)
	// 是否密码弱需要修改密码
	const [isNotAllowPass, setIsNotAllowPass] = useState(false)
	const [isLogin, setisLogin] = useState(true)
	const [isPhoneLogin, setisPhoneLogin] = useState(true)
	const dispatch = useDispatch()
	const navigate = useNavigate()
	const { routes } = useSelector((store: { counter: CounterState }) => store.counter)
	const [tokenState, setTokenState] = useLocalStorageState(storageKey('oms-token'))
	const [userState, setUserState] = useLocalStorageState<User>(storageKey('oms-user'))
	const [address, setLocalAddress] = useLocalStorageState(storageKey('oms-address'))
	const [changeValue, setChangeValue] = useLocalStorageState<any>(storageKey('oms-change-Value'))
	const [deviceKey, setDeviceKey] = useLocalStorageState<string>(storageKey('oms-device-key'))
	const [state, setState] = useSetState<CodeObject>({
		forgotPassword: false,
		forgotPasswordBtnLoading: false,
		passwordStrength: 0,
		uuid: '',
		imageVerify: '',
		verifyLoading: false,
		phoneCodeVerifyLoading: false,
		phoneCodeVerifyDisabled: false,
		phoneCodeVerifyCountdown: '',
		loginBtnLoading: false,
		forgetCodeVerifyDisabled: false,
		bindCodeVerifyDisabled: false,
		doubleCodeVerifyDisabled: false,
	})
	const [countdown, setCountdown] = useLocalStorageState<number | undefined>(storageKey('oms-phone-code-verify-countdown'))
	const [forgetcountdown, setforgetCountdown] = useLocalStorageState<number | undefined>(storageKey('oms-phone-code-forget-countdown'))
	const [bindcountdown, setbindCountdown] = useLocalStorageState<number | undefined>(storageKey('oms-phone-code-bind-countdown'))
	const [doublecountdown, setdoubleCountdown] = useLocalStorageState<number | undefined>(storageKey('oms-phone-code-double-countdown'))

	const countType: Record<string, {
		count: number | undefined,
		setData: (time?: number | undefined) => void,
		disabledName: 'phoneCodeVerifyDisabled' | 'forgetCodeVerifyDisabled' | 'bindCodeVerifyDisabled' | 'doubleCodeVerifyDisabled'
	}> = {
		login: {
			count: countdown,
			setData: (time?: number | undefined) => setCountdown(time),
			disabledName: 'phoneCodeVerifyDisabled'
		},
		forget: {
			count: forgetcountdown,
			setData: (time?: number | undefined) => setforgetCountdown(time),
			disabledName: 'forgetCodeVerifyDisabled'
		},
		bind: {
			count: bindcountdown,
			setData: (time?: number | undefined) => setbindCountdown(time),
			disabledName: 'bindCodeVerifyDisabled'
		},
		double: {
			count: doublecountdown,
			setData: (time?: number | undefined) => setdoubleCountdown(time),
			disabledName: 'doubleCodeVerifyDisabled'
		},
	}

	const [nameAndPasswordForm] = Form.useForm()
	const [phoneCodeVerifyForm] = Form.useForm()
	const [forgotPasswordForm] = Form.useForm()

	const [smsForm] = Form.useForm()
	const [bindPhoneForm] = Form.useForm()

	// 短信验证码弹窗
	const [smsValue, setSmsValue] = useSetState({
		open: false,
		phone: ''
	})

	const [bindValue, setBindValue] = useSetState<{
		open: boolean
		showBindForm?: boolean
		username?: string
	}>({
		open: false,
		showBindForm: false,
		username: ''
	})

	const [windowSize, setWindowSize] = useState({
		width: window.innerWidth,
		height: window.innerHeight
	});

	// 地址枚举处理
	const setAddressHandling = (address: AddressProps[]) => {
		type Handling =
			| {
				label: string
				value: number
				children?: Handling
			}[]
			| undefined
		const whole: Record<string, string> = {}
		const handling: (arr: AddressProps[] | undefined) => Handling = arr => {
			return arr?.map(e => {
				const obj: { label: string; value: number; children?: Handling } = {
					label: e.name,
					value: e.code
				}
				whole[e.code] = e.name
				const children = handling(e.children)
				children && (obj.children = children)
				return obj
			})
		}
		const addressObj = { whole, options: handling(address) }
		setLocalAddress(addressObj)
		dispatch(setAddress(addressObj))
	}

	const loginError = () => {
		nameAndPasswordForm.setFields([{ name: 'code', value: undefined, errors: ['请输入验证码'] }])
		dispatch(setToken(null))
		setTokenState(undefined)
		setState({ loginBtnLoading: false })
	}

	const resetPasswordInfo = (user: any, isNewUser: boolean) => {
		forgotPasswordForm.resetFields()
		forgotPasswordForm.setFieldsValue({ username: user?.name })
		isNewUser ? setIsFirstLogin(true) : setIsNotAllowPass(true)
		dispatch(setUser({ ...user, isNewUser }))
		setUserState({ ...user, isNewUser })
		setLoading(false)
	}

	const loginMethod = (token: any, user: any, isNewUser: boolean) => {
		let targetUrl = {
			path: '/',
			options: {}
		}
		if (changeValue?.target) {
			targetUrl = lodash.cloneDeep(changeValue?.target)
		}
		setChangeValue(undefined)
		dispatch(setToken(token))
		// 首次登录
		if (isNewUser === true) {
			resetPasswordInfo(user, isNewUser)
		} else {
			Promise.all([getAddress(), getDynamicRoutes()])
				.then(([{ data: address }, routes]) => {
					const watermarkConfig = {
						title: '智能供销云平台',
						orgName: user?.orgName,
						userName: user?.name,
						loginDate: user?.loginDate
					}
					drawWatermark(watermarkConfig)
					setTokenState(token)
					setAddressHandling(address)
					dispatch(setUser(user))
					setUserState(user)
					props.setRoutes(routes)
					if (targetUrl?.path === '/') {
						// const searchParams = new URLSearchParams(location.search)
						// const p = searchParams.get('p')
						// const history = JSON.parse(decodeURIComponent(atob(p ?? '')) || '{}')
						// if (history?.path) {
						// 	navigate(`${ADMIN_BASE_PATH}${history.path}`, history.options)
						// } else {
						// 	const firstPath = routes[0]?.path
						// 	navigate(`${ADMIN_BASE_PATH}${firstPath}`)
						// }
					} else if (targetUrl?.path !== '') {
						navigate(toAdminPath(`/${targetUrl?.path}`), targetUrl?.options)
					}
				})
				.catch(e => {
					console.log(e)
					loginError()
				})
		}
	}

	// 登录处理
	const getLoginSuccess = async (params: { password: string, sourceType?: number, deviceKey?: string, requestTime: string, username?: string }, form: FormInstance) => {
		const resetLogin = () => {
			dispatch(setToken(null))
			setTokenState(undefined)
			setState({ loginBtnLoading: false })
		}
		const loginError = () => {
			// 账号密码登录时失败刷新图片验证码
			if (params.password) {
				getImageVerify()
			}
			form.setFields([{ name: 'code', value: undefined, errors: ['请输入验证码'] }])
		}
		setState({ loginBtnLoading: true })
		params.sourceType = 1
		params.deviceKey = deviceKey
		const time = await getCurrentTime() || new Date().getTime()
		time ? params.requestTime = String(time) : String(new Date().getTime())
		// 获取token
		const hasToken = getSession('oms-token')
		if(hasToken){
			setState({ loginBtnLoading: false })
			const modal = Modal.warning({
				title: "提示",
				content: '已有登录账号存在，若要登录新账号，请先退出原来账号',
				maskClosable: true,
				okText: "确定",
				onOk: () => {
					window.location.reload()
					modal.destroy()
				},
				cancelText: null
			})
		} else {
			login(params)
				.then(
					({
						data: {
							isNewUser,
							token_type,
							access_token,
							refresh_token,
							username,
							userId,
							orgName,
							loginDate,
							...userInfo
						}
					}) => {
						const token = {
							type: token_type,
							access: access_token,
							refresh: refresh_token,
							time: Date.now()
						}
						const user = { ...userInfo, id: userId, name: username, orgName, loginDate }
						loginMethod(token, user, isNewUser)
					}
				)
				.catch((err) => {
					if(err.response?.data?.code === "G3612"){
						setBindValue({ open: true, username: params?.username })
					}else if(err.response?.data?.code === "G3613"){
						smsForm.setFieldValue('mobile', err.response?.data?.msg?.split('手机号:')?.[1])
						setSmsValue({ open: true, phone: err.response?.data?.msg?.split('手机号:')?.[1] })
					}else if(err.response?.data?.code === "G3616"){
					resetPasswordInfo({ name: params.username, id: err.response?.data?.msg }, false)
				}else{
						if(form === smsForm){
							setSmsValue({
								open: false
							})
						}
						loginError()
					}
					resetLogin()
				})
		}
		
	}

	// 账号密码登录
	const getNameAndPasswordLogin = () => {
		nameAndPasswordForm
			.validateFields()
			.then(({ password, ...value }) => {
				const params = { ...value, password: setEncrypt(password), uuid: state.uuid, grantType: 'captcha' }
				getLoginSuccess(params, nameAndPasswordForm)
			})
			.catch(() => { })
	}

	// 手机号登录
	const getPhoneCodeLogin = () => {
		phoneCodeVerifyForm
			.validateFields()
			.then(value => {
				const params = { ...value, grantType: 'sms_code' }
				getLoginSuccess(params, phoneCodeVerifyForm)
			})
			.catch(() => { })
	}

	// 双因子验证码登录
	const deviceKeyLogin = async() => {
		smsForm
			.validateFields()
			.then(async value => {
				const nameParams = await nameAndPasswordForm.validateFields()
				const params = { ...nameParams, password: setEncrypt(nameParams?.password), uuid: state.uuid, ...value, grantType: 'captcha', mobile: smsValue.phone }
				getLoginSuccess(params, smsForm)
			})
	}

	// 退出登录
	const closeLoginState = async () => {
		await closeLogin().then(() => {
			clearOmsStorage()
			// location.reload()
			// sessionStorage.clear()
			// localStorage.clear()
			// window.location.reload()
		})
	}

	// 获取图片验证码
	const getImageVerify = () => {
		setState({ verifyLoading: true })
		getCaptcha()
			.then(({ data: { img, uuid } }) => {
				setState({ uuid, imageVerify: img, verifyLoading: false })
			})
			.catch(() => {
				setState({ imageVerify: '', verifyLoading: false })
			})
	}

	// 更新短信倒计时
	const getTextMessage = (time: number | undefined, sendType: string) => {
		// setState({ verifyLoading: false, phoneCodeVerifyDisabled: true })
		// setCountdown(time)
		const params = {
			verifyLoading: false
		}
		setState({ ...params, [countType?.[sendType]?.disabledName]: true })
		countType?.[sendType]?.setData(time)
		const times = setInterval(() => {
			if (time && time > 1) {
				time -= 1
				// setCountdown(time)
				countType?.[sendType]?.setData(time)
			} else {
				// setState({ phoneCodeVerifyDisabled: false })
				// setCountdown()
				const params = {}
				setState({ ...params, [countType?.[sendType]?.disabledName]: false })
				countType?.[sendType]?.setData()
				clearInterval(times)
			}
		}, 1000)
	}

	// 获取短信验证码
	const getPhoneCodeVerify = (form: FormInstance, type: string, sendType: ISendType) => {
		const phoneCode = form.getFieldValue('mobile')
		if (phoneCode && regexp.phoneCode.test(phoneCode)) {
			const params = new FormData()
			params.append('phoneNumber', phoneCode)
			params.append('smsCodeType', type)
			setState({ verifyLoading: true })
			sendSmsCode(params)
				.then(() => {
					message.success(`短信已发送自您的手机号：${phoneCode}，请注意查收`)
					getTextMessage(60, sendType)
				})
				.catch(() => {
					setState({ verifyLoading: false })
				})
		} else {
			form.setFields([{ name: 'mobile', errors: ['请输入11位手机号'] }])
		}
	}

	const [isModalOpen, setIsModalOpen] = useState(false)

	// 绑定手机号
	const bindPhoneMethod = async() => {
		bindPhoneForm
			.validateFields()
			.then(async value => {
				console.log(value);
				let params: {code: string; mobile: string; username?: string; requestTime?: string} = {
					code: value?.code,
					mobile: value?.mobile,
					username: bindValue?.username
				}
				const time = await getCurrentTime() || new Date().getTime()
				time ? params.requestTime = String(time) : String(new Date().getTime())
				twoFactorBindPhoneNumber(params).then(({ data }) => {
					message.success('绑定成功')
					setBindValue({ showBindForm: false })
					bindPhoneForm.resetFields()
				})
			})
			.catch(() => { })
	}

	const showModal = () => {
		setIsModalOpen(true)
	}

	const handleOk = () => {
		setIsModalOpen(false)
	}

	const handleCancel = () => {
		setIsModalOpen(false)
	}

	// 登录表单
	const items: TabsProps['items'] = [
		{
			key: '1',
			label: '账号密码登录',
			disabled: state.loginBtnLoading || state.verifyLoading,
			children: (
				<PasswordLogin
					nameAndPasswordForm={nameAndPasswordForm}
					state={state}
					getImageVerify={getImageVerify}
					setState={setState}
					isLogin={isLogin}
					getNameAndPasswordLogin={getNameAndPasswordLogin}
					isModalOpen={isModalOpen}
					showModal={showModal}
					setisLogin={setisLogin}
				></PasswordLogin>
			)
		},
		{
			key: '2',
			label: '手机号登录',
			disabled: state.loginBtnLoading || state.verifyLoading,
			children: (
				<PhoneCodeLogin
					phoneCodeVerifyForm={phoneCodeVerifyForm}
					state={state}
					isModalOpen={isModalOpen}
					showModal={showModal}
					countdown={countType.login.count}
					getPhoneCodeVerify={getPhoneCodeVerify}
					isPhoneLogin={isPhoneLogin}
					getPhoneCodeLogin={getPhoneCodeLogin}
					setisPhoneLogin={setisPhoneLogin}
				></PhoneCodeLogin>
			)
		}
	]

	useEffect(() => {
		const handleResize = () => {
			setWindowSize({
				width: window.innerWidth,
				height: window.innerHeight
			});
		};
		
		window.addEventListener('resize', handleResize);

		// 无uuid设置uuid
		if(!deviceKey){
			setDeviceKey(guid())
		}
		if (changeValue === undefined) {
			setLoading(false)
		}
		// 登录后更新动态路由信息会跳转菜单树下第一个路由
		if (tokenState && !userState?.isNewUser) {
			const searchParams = new URLSearchParams(location.search)
			const p = searchParams.get('p')
			const history = JSON.parse(decodeURIComponent(atob(p ?? '')) || '{}')
			if (history?.path) {
				// 兼容，无'/'加'/'
				const endpath = history.path?.startsWith('/') ? history.path : `/${history.path}`
				let hasRouter = false
				routes.find(e => {
					if (e.path === `${endpath.replaceAll('_', '-')}`) {
						hasRouter = true
					}
				})
				if (!hasRouter && routes?.length > 0) {
					setLoading(true)
					message.error('权限与当前账户不匹配、将跳转首页，如有疑问、请联系管理员')
					setTimeout(() => {
						navigate(`${ADMIN_BASE_PATH}${routes[0]?.path}`)
						setLoading(false)
					}, 1000);
				}else{
					navigate(`${ADMIN_BASE_PATH}${endpath.replaceAll('_', '-')}`, history.options)
				}
				
			} else {
				const firstPath = routes[0]?.path
				if (firstPath) {
					navigate(`${ADMIN_BASE_PATH}${firstPath}`)
				}
			}
		} else {
			for (let i in countType) {
				if (countType?.[i]?.count) {
					getTextMessage(countType?.[i]?.count, i)
				}
			}
			getImageVerify()
		}
	}, [])

	const addChangeValue = lodash.debounce(() => {
		if (changeValue) {
			const {
				isNewUser,
				token_type,
				access_token,
				refresh_token,
				username,
				userId,
				orgName,
				loginDate,
				...userInfo
			} = changeValue?.user
			const token = {
				type: token_type,
				access: access_token,
				refresh: refresh_token,
				time: Date.now()
			}
			const user = { ...userInfo, id: userId, name: username, orgName, loginDate }
			loginMethod(token, user, false)
		}
	}, 1000)

	useEffect(() => {
		addChangeValue()
	}, [changeValue])

	useEffect(() => {
		if (userState?.isNewUser && isFirstLogin === false) {
			// 是首次登录且已经登录了的话，刷新界面清楚token
			closeLoginState()
		}
	}, [userState])

	const calcWidth = (height: number, width: number) => {
		const defaultHeight = 1000
		const defaultWidth = 1950
		if(height > defaultHeight || width > defaultWidth){
			if(height - defaultHeight){
				return `calc(100% + ${(height - defaultHeight) / 2}px)`
			}else {
				return '100%'
			}
		}else{
			if(defaultWidth - width > 400){
				return `calc(100% + ${(height - defaultHeight) / 2}px)`
			} else {
				return 'calc(100% - 150px)'
			}
		}
		
	}

	return (
		<Spin spinning={loading} style={{ background: 'white' }} size="large" tip="正在加载中、请稍候...">
			<div className={modules.login}>
				<div className="bg" style={{ width: windowSize.height > 620 ? calcWidth(windowSize?.height, windowSize?.width) : 'calc(100% - 210px)' }}>
					<div className="logo">
						<img src={Icon}/>
					</div>
				</div>
				<div className="login-content">
					<div style={{ height: windowSize.height > 748 ? '748px' : windowSize.height, width: '100%' }}>
						<div className="content-logo">
							<span className="welcome">欢迎登录</span>
							<div style={{ display: 'flex' }}>
								<h3 className="name">智能供销云平台</h3>
								{tagColor?.[VITE_APP_ENV || ''] ? (
									<div
										className={modules.textag}
										style={{ backgroundColor: tagColor?.[VITE_APP_ENV || '']?.color }}
									>
										{tagColor?.[VITE_APP_ENV || '']?.text}
									</div>
								) : (
									<></>
								)}
							</div>
						</div>
						{bindValue?.showBindForm && (
							<BindPhone
								username={bindValue?.username}
								bindPhoneForm={bindPhoneForm}
								state={state}
								countdown={countType.bind.count}
								getPhoneCodeVerify={getPhoneCodeVerify}
								bindPhoneMethod={bindPhoneMethod}
								setBindValue={setBindValue}
							></BindPhone>
						)}
						{!bindValue?.showBindForm && (isFirstLogin || isNotAllowPass) && (
							<FirstLogin
								forgotPasswordForm={forgotPasswordForm}
								setState={setState}
								state={state}
								nameAndPasswordForm={nameAndPasswordForm}
								setIsFirstLogin={setIsFirstLogin}
								userState={userState}
								closeLoginState={closeLoginState}
								setIsNotAllowPass={setIsNotAllowPass}
								updateType={isNotAllowPass ? 'change' : 'first'}
							/>
						) }
						{!bindValue?.showBindForm && !(isFirstLogin || isNotAllowPass) && state.forgotPassword && (
							<ForgetPassword
								forgotPasswordForm={forgotPasswordForm}
								setState={setState}
								state={state}
								getPhoneCodeVerify={getPhoneCodeVerify}
								countdown={countType.forget.count}
							/>
						) }
						{!bindValue?.showBindForm && !(isFirstLogin || isNotAllowPass) && !state.forgotPassword && (
							<Tabs defaultActiveKey="1" size="large" centered items={items} />
						)}
					</div>
				</div>
				<PrivacyPolicy isModalOpen={isModalOpen} handleOk={handleOk} handleCancel={handleCancel}/>
				<SmsLogin
					smsValue={smsValue}
					setSmsValue={setSmsValue}
					smsForm={smsForm}
					deviceKeyLogin={deviceKeyLogin}
					state={state}
					countType={countType}
					getPhoneCodeVerify={getPhoneCodeVerify}
				/>
				<FailModal setBindValue={setBindValue} bindValue={bindValue} setSmsValue={setSmsValue}/>
			</div>
		</Spin>
	)
}
