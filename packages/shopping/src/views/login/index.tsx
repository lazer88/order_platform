import { useContext, useState } from '@shared/deps/react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import { useDeviceKey } from '@shared/src/views/login/hooks/useDeviceKey'
import { getAddress } from '@/api/request'
import { setUser, setToken, setAddress, User, CounterState } from '@/store/features/counter'
import {
	getCaptcha,
	sendSmsCode,
	login,
	closeLogin,
	twoFactorBindPhoneNumber,
	retrievePassword,
	updatePassword
} from '@/api/login'
import {
	logo,
} from './config'
import DynamicRoutes from '@/router/dynamic-routes'
import { RouterContext } from '@/router'
import drawWatermark from '@/utils/watermark'
import { getCurrentTime } from '@/api/utils'
import { storageKey, clearShoppingStorage } from '@/const'
import { getSession } from '@/utils/common'
import Loginn from '@shared/src/views/login'
import { RoutesProps } from '@/router/interface'

type Address = {
	code: number
	name: string
	children?: Address[]
}

const { VITE_APP_ENV } = import.meta.env

export default () => {
	const { routes } = useSelector((store: { counter: CounterState }) => store.counter)
	const dispatch = useDispatch()
	const [tokenState, setTokenState] = useLocalStorageState(storageKey('shopping-token'))
	const [userState, setUserState] = useLocalStorageState<User>(storageKey('shopping-user'))
	const [, setAddressState] = useLocalStorageState(storageKey('shopping-address'))
	const [changeValue, setChangeValue] = useLocalStorageState<any>(storageKey('shopping-change-Value'))
	const { deviceKey, setDeviceKey } = useDeviceKey(storageKey('shopping-device-key'))
	const { setRoutes } = useContext(RouterContext) ?? {}
	const [countdown, setCountdown] = useLocalStorageState<number | undefined>(storageKey('shopping-phone-code-verify-countdown'))
	const [forgetcountdown, setforgetCountdown] = useLocalStorageState<number | undefined>(
		storageKey('shopping-phone-code-forget-countdown')
	)
	const [bindcountdown, setbindCountdown] = useLocalStorageState<number | undefined>(
		storageKey('shopping-phone-code-bind-countdown')
	)
	const [doublecountdown, setdoubleCountdown] = useLocalStorageState<number | undefined>(
		storageKey('shopping-phone-code-double-countdown')
	)

	const [windowSize, setWindowSize] = useState({
		width: window.innerWidth,
		height: window.innerHeight
	});

	// 地址枚举处理
	const setAddressHandling = (address: Address[]) => {
		type Handling =
			| {
					label: string
					value: number
					children?: Handling
			  }[]
			| undefined
		const whole: Record<string, string> = {}
		const handling: (arr: Address[] | undefined) => Handling = arr => {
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
		setAddressState(addressObj)
		dispatch(setAddress(addressObj))
	}

	const setUserValue = (user: any, isNewUser?: boolean) => {
		dispatch(setUser({ ...user, isNewUser }))
		setUserState({ ...user, isNewUser })
	}

	const setDispatchToken = (token: any) => {
		dispatch(setToken(token))
	}

	const setLoginRoutes = (routes: Partial<RoutesProps>[]) => {
		setRoutes?.(routes)
	}

	const resetToken = () => {
		dispatch(setToken(null))
		setTokenState(undefined)
	}

	const hasTokenMethod = () => {
		return getSession('shopping-token')
	}
	// 退出登录
	const closeLoginState = async () => {
		await closeLogin().then(() => {
			clearShoppingStorage()
			dispatch(setToken(null))
		})
	}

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

	const LoginProps = {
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
	}

	return (
		<Loginn loginType={'shopping'} {...LoginProps}>
			<div className="bg" style={{ width: windowSize.height > 620 ? calcWidth(windowSize?.height, windowSize?.width) : 'calc(100% - 210px)' }}>
				<div className="logo">{logo}</div>
			</div>
		</Loginn>
	)
}
