import { Form, FormInstance, Modal, Spin, Tabs, TabsProps, message } from 'antd'
import modules from './index.module.scss'
import { CodeObject, IProps, ISendType } from './interface'
import { useSetState } from 'ahooks'
import BindPhone from './compoents/bind-phone'
import { useEffect, useRef, useState } from 'react'
import FirstLogin from './compoents/first-login'
import ForgetPassword from './compoents/forget-password'
import PasswordLogin from './compoents/password-login'
import PhoneCodeLogin from './compoents/phone-code-login'
import { guid, setEncrypt, regexp, tagColor } from './config'
import PrivacyPolicy from './compoents/privacy-policy'
import SmsLogin from './compoents/sms-login'
import FailModal from './compoents/fail-modal'
import ExpiryModal from './compoents/expiry-modal'
import { useLocation, useNavigate } from 'react-router-dom'
import lodash from 'lodash'
import SliderCaptcha, { ISliderCaptcha } from './compoents/slider-captcha'

export default (props: IProps) => {
    const {
        loginType,
        children,
        windowSize,
        setWindowSize,
        VITE_APP_ENV,
        countdown,
        setCountdown,
        forgetcountdown,
        setforgetCountdown,
        bindcountdown,
        setbindCountdown,
        doublecountdown,
        setdoubleCountdown,
        sendSmsCode,
        getCurrentTime,
        twoFactorBindPhoneNumber,
        userState,
        closeLoginState,
        getCaptcha,
        resetToken,
        deviceKey,
        hasTokenMethod,
        login,
        setUserValue,
        setDeviceKey,
        changeValue,
        setChangeValue,
        tokenState,
        setTokenState,
        routes,
        setDispatchToken,
        getAddress,
        DynamicRoutes,
        setAddressHandling,
        setLoginRoutes,
        drawWatermark,
        retrievePassword,
        updatePassword
    } = props
    const [loading, setLoading] = useState<boolean>(true)
    // 是否首次登录
    const [isFirstLogin, setIsFirstLogin] = useState(false)
    // 是否密码弱需要修改密码
    const [isNotAllowPass, setIsNotAllowPass] = useState(false)
    const [isLogin, setisLogin] = useState(true)
    const [isPhoneLogin, setisPhoneLogin] = useState(true)
    const navigate = useNavigate()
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
        doubleCodeVerifyDisabled: false
    })
    const searchParams = new URLSearchParams(useLocation().search)
    const [nameAndPasswordForm] = Form.useForm()
    const [phoneCodeVerifyForm] = Form.useForm()
    const [forgotPasswordForm] = Form.useForm()

    const [smsForm] = Form.useForm()
    const [bindPhoneForm] = Form.useForm()

    const [userNameChangeMobil, setUserNameChangeMobil] = useState<boolean>(false)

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

    const countType: Record<
        string,
        {
            count: number | undefined
            setData: (time?: number | undefined) => void
            disabledName:
            | 'phoneCodeVerifyDisabled'
            | 'forgetCodeVerifyDisabled'
            | 'bindCodeVerifyDisabled'
            | 'doubleCodeVerifyDisabled'
        }
    > = {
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
        }
    }

    // 获取图片验证码
    const getImageVerify = () => {
        setState({ verifyLoading: true })
        // 去除原验证码接口，后续弃用再删除，先注释
        // getCaptcha()
        //     .then(({ data: { img, uuid } }) => {
        //         setState({ uuid, imageVerify: img, verifyLoading: false })
        //     })
        //     .catch(() => {
        //         setState({ imageVerify: '', verifyLoading: false })
        //     })
    }

    // 更新短信倒计时
    const getTextMessage = (time: number | undefined, sendType: string) => {
        const params = {
            verifyLoading: false
        }
        setState({ ...params, [countType?.[sendType]?.disabledName]: true })
        countType?.[sendType]?.setData(time)
        const times = setInterval(() => {
            if (time && time > 1) {
                time -= 1
                countType?.[sendType]?.setData(time)
            } else {
                const params = {}
                setState({ ...params, [countType?.[sendType]?.disabledName]: false })
                countType?.[sendType]?.setData()
                clearInterval(times)
            }
        }, 1000)
    }

    // 获取短信验证码
    const getPhoneCodeVerify = (form: FormInstance, type: string, sendType: ISendType, sliderCaptchaId: string) => {
        const phoneCode = form.getFieldValue('mobile')
        if (phoneCode && regexp.phoneCode.test(phoneCode)) {
            const params = new FormData()
            params.append('phoneNumber', phoneCode)
            params.append('smsCodeType', type)
            // 双因子验证不传sliderCaptchaId
			if(sendType !== 'double'){
				params.append('sliderCaptchaId', sliderCaptchaId)
			}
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
    const bindPhoneMethod = async () => {
        bindPhoneForm
            .validateFields()
            .then(async value => {
                let params: { code: string; mobile: string; username?: string; requestTime?: string } = {
                    code: value?.code,
                    mobile: value?.mobile,
                    username: bindValue?.username
                }
                const time = (await getCurrentTime()) || new Date().getTime()
                time ? (params.requestTime = String(time)) : String(new Date().getTime())
                twoFactorBindPhoneNumber(params).then(({ data }) => {
                    console.log(data);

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

    const phoneMethod = (form: FormInstance, type: string, sendType: ISendType) => {
		const phoneCode = form.getFieldValue('mobile')
		if (phoneCode && regexp.phoneCode.test(phoneCode)) {
			setSilderType('phone')
			setSilderTypeParams({
				phone: {
					params: {},
					method: (e?: string) => getPhoneCodeVerify(form, type, sendType, e || '0'),
					setLoadingTrue: () => setState({ verifyLoading: true }),
					setLoadingFalse: () => setState({ verifyLoading: false })
				}
			})
			openSilder()
		} else {
			form.setFields([{ name: 'mobile', errors: ['请输入11位手机号'] }])
		}
	}

    const [updateModal, setUpdateModal] = useSetState<{ open: boolean; username?: string; id?: number | string; mobile?: string}>({
		open: false
	})

    const resetPasswordInfo = (user: any, isNewUser: boolean, mobile?: string) => {
        setUserNameChangeMobil(false)
        forgotPasswordForm.resetFields()
        if(mobile){
            forgotPasswordForm.setFieldsValue({ mobile: mobile, showMobile: mobile?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') })
            setUserNameChangeMobil(true)
        }else{
            forgotPasswordForm.setFieldsValue({ username: user?.name })
            setUserNameChangeMobil(false)
        }
        isNewUser ? setIsFirstLogin(true) : setIsNotAllowPass(true)
        setUserValue(user, isNewUser)
    }

    const [silderType, setSilderType] = useState<string>('phone')

	const [silderTypeParams, setSilderTypeParams] = useSetState<Record<string, { params?: any; method: (e?: string) => void; setLoadingTrue?: () => void; setLoadingFalse?: () => void; }>>({
		'password': {
			params: {},
			method: (e?: string) => {},
		},
		'phone': {
			params: {},
			method: (e?: string) => getPhoneCodeVerify(phoneCodeVerifyForm, '1', 'login', e || '0')
		}
	})

    const loginError = () => {
        nameAndPasswordForm.setFields([{ name: 'code', value: undefined, errors: ['请输入验证码'] }])
        setDispatchToken(null)
        setTokenState(undefined)
        setState({ loginBtnLoading: false })
    }

    const loginMethod = (token: any, user: any, isNewUser: boolean) => {
		let target = {
			path: searchParams.get('to') ?? '/',
			options: {}
		}
		if (changeValue?.target) {
			target = lodash.cloneDeep(changeValue?.target)
		}
		setChangeValue(undefined)
		setDispatchToken(token)
		// 首次登录
		if (isNewUser === true) {
			resetPasswordInfo(user, isNewUser)
		} else {
			Promise.all([getAddress(), DynamicRoutes()])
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
					setUserValue(user)
					setLoginRoutes?.(routes)
                    if (target?.path !== '/') {
                        // 路径前有'/'则去除'/'
						loginType === 'shopping' ? navigate(target?.path, target?.options) : 
                        navigate(`/admin/${target?.path?.startsWith("/") ? target?.path?.slice(1) : target?.path}`, target?.options)
					} 
				})
				.catch(loginError)
		}
	}

    // 登录处理
	const getLoginSuccess = async (
		params: { password: string; sourceType?: number; deviceKey?: string; requestTime: string; username?: string; mobile?: string },
		form: FormInstance
	) => {
		const resetLogin = () => {
			resetToken()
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
		const time = (await getCurrentTime()) || new Date().getTime()
		time ? (params.requestTime = String(time)) : String(new Date().getTime())
		// 获取token
		const hasToken = hasTokenMethod()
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
                            passwordUpdatedTime,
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
						const user = { ...userInfo, id: userId, name: username, orgName, loginDate, passwordUpdatedTime }
						loginMethod(token, user, isNewUser)
					}
				)
				.catch(err => {
					if (err.response?.data?.code === 'G3612') {
                        // code=G3612 则为手机号未绑定，需要绑定手机号
						setBindValue({ open: true, username: params?.username })
					} else if (err.response?.data?.code === 'G3613') {
                        // code=G3613 则需要提示发送验证码
						smsForm.setFieldValue('mobile', err.response?.data?.msg?.split('手机号:')?.[1])
						setSmsValue({ open: true, phone: err.response?.data?.msg?.split('手机号:')?.[1] })
					} else if (err.response?.data?.code === "G3616"){
                        // code=G3613 则弱密码，需要更改密码
                        resetPasswordInfo({ name: params.username, id: err.response?.data?.msg }, false)
                    } else if (err.response?.data?.code === "G3617"){
						setUpdateModal({ open: true, id: err.response?.data?.msg, username: params.username, mobile: params?.mobile })
					} else {
                            if(form === smsForm){
                                setSmsValue({
                                    open: false
                                })
                            }
                            loginError()
                        }
                        resetLogin()
                    })
				// .finally(() => {
				// 	setState({ loginBtnLoading: false })
				// })
		}
		
	}

    const openSilder = () => {
		form?.current?.silderInit()
	}

    // 账号密码登录
    const getNameAndPasswordLogin = () => {
        nameAndPasswordForm
            .validateFields()
            .then(({ password, ...value }) => {
                const params = { ...value, password: setEncrypt(password), uuid: state.uuid, grantType: 'password' }
                setSilderType('password')
				setSilderTypeParams({
					password: {
						params,
						method: (e?: string) => getLoginSuccess({...params, sliderCaptchaId: e}, nameAndPasswordForm),
						setLoadingTrue: () => setState({ loginBtnLoading: true }),
						setLoadingFalse: () => setState({ loginBtnLoading: false })
					}
				})
				openSilder()
                // getLoginSuccess(params, nameAndPasswordForm)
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
	const deviceKeyLogin = async () => {
		smsForm.validateFields().then(async value => {
			const nameParams = await nameAndPasswordForm.validateFields()
			const params = {
				...nameParams,
				password: setEncrypt(nameParams?.password),
				uuid: state.uuid,
				...value,
				grantType: 'password',
				mobile: smsValue.phone
			}
			getLoginSuccess(params, smsForm)
		})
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
                    phoneMethod={phoneMethod}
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
        if (!deviceKey) {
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
                        loginType === 'shopping' ? navigate(`/`) : navigate(`/admin${routes[0]?.path}`)
                        
                        setLoading(false)
                    }, 1000)
                } else {
                    loginType === 'shopping' ? navigate(`${endpath.replaceAll('_', '-')}`, history.options)
                    : navigate(`/admin${endpath.replaceAll('_', '-')}`, history.options)
                }
            } else {
                const navHome = {
                    'shopping': () => {
                        navigate('/')
                    },
                    'oms': () => {
                        const firstPath = routes[0]?.path
                        if (firstPath) {
                            navigate(`/admin${firstPath}`)
                        }
                    }
                }
                navHome?.[loginType]?.()
                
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
                passwordUpdatedTime,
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
            const user = { ...userInfo, id: userId, name: username, orgName, loginDate, passwordUpdatedTime }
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

    const form = useRef<ISliderCaptcha>(null)

    return <Spin spinning={loading} style={{ background: 'white' }} size="large" tip="正在加载中、请稍候...">
        <SliderCaptcha 
            onRequest={(e) => silderTypeParams?.[silderType]?.method(e)} 
            setLoadingTrue={silderTypeParams?.[silderType]?.setLoadingTrue} 
            setLoadingFalse={silderTypeParams?.[silderType]?.setLoadingFalse}  
            ref={form}/>
        <div className={modules.login}>
            {children}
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
                            phoneMethod={phoneMethod}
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
                            updatePassword={updatePassword}
                            userNameChangeMobil={userNameChangeMobil}
                        />
                    )}
                    {!bindValue?.showBindForm && !(isFirstLogin || isNotAllowPass) && state.forgotPassword && (
                        <ForgetPassword
                            forgotPasswordForm={forgotPasswordForm}
                            setState={setState}
                            state={state}
                            phoneMethod={phoneMethod}
                            countdown={countType.forget.count}
                            retrievePassword={retrievePassword}
                        />
                    )}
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
            <ExpiryModal setUpdateModal={setUpdateModal} updateModal={updateModal} resetPasswordInfo={resetPasswordInfo} setSmsValue={setSmsValue}></ExpiryModal>
        </div>
    </Spin>
}