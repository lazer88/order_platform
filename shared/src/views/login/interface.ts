import { SetState } from "ahooks/lib/createUseStorageState"
import type { CustomIconComponentProps } from '@ant-design/icons/lib/components/Icon'
import { FormInstance } from "antd"

interface IWindowSize {
    width: number
    height: number
}

type ISetLocalStrorageState = (this: unknown, value: SetState<number | undefined>) => void
type ILocalStrorageState = number | undefined
type ISendType = "login" | "forget" | "bind" | "double"
type ILoginIcon = (props: Partial<CustomIconComponentProps>) => JSX.Element
enum CODETYPE {
	LOGIN = '1',
	FORGET = '2',
	BIND = '3',
	CHANGE = '4',
	DOUBLE = '5'
}

export interface IResponseData<T> {
	msg: string
	code: string
	data: T
	popupType: number
	headers?: Partial<{
		'content-disposition': string
		date: string
		filename?: string
	}>
}

export type User = {
	name: string
	id?: number
	rootOrgId?: number
	currentOrgId?: number
	customerOrgId?: number
	customerType?: number //1, "格力" 2, "销售公司" 3, "二级经销商" 4, "代理商"), 5, "直营商"), 6, "工程公司"), 7, "服务商");
	orgNature?: number
	outletsName?: string
	orgFunctions?: string
	token?: {
		access: string
		refresh: string
		type: string
	}
	nickname?: string
	outletsId?: number
	orgName?: string
	loginDate?: number
	isNewUser?: boolean
	tenantIds?: Array<string>
	passwordUpdatedTime?: number
}

interface RoutesProps {
	path: string
	label: string
	type: number
}

type Address = {
	code: number
	name: string
	children?: Address[]
}

interface Config {
	title: string
	orgName?: string
	userName?: string
	loginDate?: number
}

type ILoginType = 'shopping' | 'oms'

interface IProps {
    loginType: ILoginType	// 登录端
    children?: JSX.Element	// 背景图
    windowSize: IWindowSize	// 背景图大小调整
    setWindowSize: React.Dispatch<React.SetStateAction<IWindowSize>>// 背景图大小调整
    VITE_APP_ENV?: any	// 环境变量
    countdown: ILocalStrorageState	// 验证码缓存
    setCountdown: ISetLocalStrorageState	// 验证码缓存
    forgetcountdown: ILocalStrorageState	// 验证码缓存
    setforgetCountdown: ISetLocalStrorageState	// 验证码缓存
    bindcountdown: ILocalStrorageState	// 验证码缓存
    setbindCountdown: ISetLocalStrorageState	// 验证码缓存
    doublecountdown: ILocalStrorageState	// 验证码缓存
    setdoubleCountdown: ISetLocalStrorageState	// 验证码缓存
    sendSmsCode: (data: object) => Promise<IResponseData<any>>	// 短信验证码接口
    getCurrentTime: () => Promise<number>	// 获取当前时间
    twoFactorBindPhoneNumber: (data: object) => Promise<IResponseData<any>>		// 双因子验证绑定手机号接口
    userState: User		// 用户信息
    closeLoginState: () => Promise<void>	// 退出登录
    getCaptcha: () => Promise<IResponseData<any>>	// 验证码接口
    resetToken: () => void		// 重置token
    deviceKey: string		// uuid
	setDeviceKey: (this: unknown, value: SetState<string>) => void		// uuid
    hasTokenMethod: () => any		// 判断缓存是否有token
    login: (data: object) => Promise<IResponseData<any>>		// 登录接口
    setUserValue: (user: any, isNewUser?: boolean) => void		//设置用户信息
    changeValue: any	// 跨系统登录信息
    setChangeValue: (this: unknown, value: any) => void		// 跨系统登录信息
    tokenState: any		// token信息
    setTokenState: (this: unknown, value: unknown) => void		// token信息
    routes: RoutesProps[]		// 路由
    setDispatchToken: (token: any) => void		// redux token
    getAddress: () => Promise<IResponseData<any>>		// 获取地址接口
    DynamicRoutes: () => Promise<Partial<RoutesProps>[]>	// 菜单方法
    setAddressHandling: (address: Address[]) => void	// 设置地址
    setLoginRoutes: (routes: Partial<RoutesProps>[]) => void	// 设置路由
    drawWatermark: (config: Config) => void		// 水印
    retrievePassword: (data: object) => Promise<IResponseData<any>>		// 根据用户手机号找回密码接口
	updatePassword: (data: object) => Promise<IResponseData<any>>		// 更新密码接口
}

interface CodeObject {
	forgotPassword: boolean
	forgotPasswordBtnLoading: boolean
	passwordStrength: number
	uuid: string
	imageVerify: string
	verifyLoading: boolean
	phoneCodeVerifyLoading: boolean
	phoneCodeVerifyDisabled: boolean
	phoneCodeVerifyCountdown: string
	loginBtnLoading: boolean
	forgetCodeVerifyDisabled: boolean
	bindCodeVerifyDisabled: boolean
	doubleCodeVerifyDisabled: boolean
}

export type { IProps, CodeObject, ISendType, ILoginIcon, ILoginType }
export { CODETYPE }