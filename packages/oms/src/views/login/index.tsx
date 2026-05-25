import { useState } from '@shared/deps/react'
import { useSelector, useDispatch } from 'react-redux'
import { useLocalStorageState, useSetState } from '@shared/deps/ahooks'
import { useDeviceKey } from '@shared/src/views/login/hooks/useDeviceKey'
import { getAddress } from '@/api/request'
import { setUser, setToken, CounterState, User, setAddress } from '@/store/features/counter'
import { getCaptcha, sendSmsCode, retrievePassword, login, updatePassword, closeLogin, twoFactorBindPhoneNumber } from '@/api/login'
import { Routes, getDynamicRoutes } from '@/router'
import drawWatermark from '@/utils/watermark'
import { getCurrentTime } from '@/api/utils'
import Icon from '@/assets/images/login/icon.svg'
import { getSession } from '@/utils/common'
import Loginn from '@shared/src/views/login'
import { RoutesProps } from '@/router/interface'

type AddressProps = {
    code: number
    name: string
    children?: AddressProps[]
}

const { VITE_APP_ENV } = import.meta.env

export default (props: { setRoutes: (e: Partial<Routes>[]) => void }) => {
    const dispatch = useDispatch()
    const { routes } = useSelector((store: { counter: CounterState }) => store.counter)
    const [tokenState, setTokenState] = useLocalStorageState('oms-token')
    const [userState, setUserState] = useLocalStorageState<User>('oms-user')
    const [address, setLocalAddress] = useLocalStorageState('oms-address')
    const [changeValue, setChangeValue] = useLocalStorageState<any>('oms-change-Value')
    const { deviceKey, setDeviceKey } = useDeviceKey('oms-device-key')
    const [countdown, setCountdown] = useLocalStorageState<number | undefined>('oms-phone-code-verify-countdown')
    const [forgetcountdown, setforgetCountdown] = useLocalStorageState<number | undefined>('oms-phone-code-forget-countdown')
    const [bindcountdown, setbindCountdown] = useLocalStorageState<number | undefined>('oms-phone-code-bind-countdown')
    const [doublecountdown, setdoubleCountdown] = useLocalStorageState<number | undefined>('oms-phone-code-double-countdown')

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

    const setUserValue = (user: any, isNewUser?: boolean) => {
		dispatch(setUser({ ...user, isNewUser }))
		setUserState({ ...user, isNewUser })
	}

	const setDispatchToken = (token: any) => {
		dispatch(setToken(token))
	}

    const setLoginRoutes = (routes: Partial<RoutesProps>[]) => {
		props?.setRoutes?.(routes)
	}

    const resetToken = () => {
		dispatch(setToken(null))
		setTokenState(undefined)
	}

    const hasTokenMethod = () => {
		return getSession('oms-token')
	}

    // 退出登录
    const closeLoginState = async () => {
        await closeLogin().then(() => {
            Object.keys(localStorage).map(key => {
                if (/oms/.test(key) && key !== 'oms-device-key') {
                    localStorage.removeItem(key)
                }
            })
            // location.reload()
            // sessionStorage.clear()
            // localStorage.clear()
            // window.location.reload()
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
        DynamicRoutes: getDynamicRoutes,
        setAddressHandling,
        setLoginRoutes,
        drawWatermark,
		retrievePassword,
		updatePassword
	}

    return (
        
        <Loginn loginType={'oms'} {...LoginProps}>
			<div className="bg" style={{ width: windowSize.height > 620 ? calcWidth(windowSize?.height, windowSize?.width) : 'calc(100% - 210px)' }}>
                <div className="logo">
                    <img src={Icon}/>
                </div>
            </div>
		</Loginn>
    )
}
