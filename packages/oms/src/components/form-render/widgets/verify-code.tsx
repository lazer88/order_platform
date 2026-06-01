import React, { useEffect, ChangeEvent, useRef } from '@shared/deps/react'
import { useBoolean, useLocalStorageState } from '@shared/deps/ahooks'
import { FormInstance } from '@/components/form-render'
import { sendSmsCode, sendSmsCodeForCheck } from '@/api/basics/user'
import { Input, Button, message } from '@shared/deps/antd'
import SliderCaptcha, { ISliderCaptcha } from '@shared/src/views/login/compoents/slider-captcha'
import { useDeviceKey } from '@shared/src/views/login/hooks/useDeviceKey'
import { storageKey } from '@/const'

interface IProps {
	value?: string
	phoneCodeKey: string
	codeType: number | string
	addons: FormInstance
	onChange: (e: ChangeEvent<HTMLInputElement>) => void
}

const Index: React.FC<IProps> = props => {
	const [loading, { setFalse, setTrue }] = useBoolean(false)
	const [countdown, setCountdown] = useLocalStorageState<number | undefined>(storageKey('phone-code-verify-countdown'))
	const { deviceKey } = useDeviceKey(storageKey('oms-device-key'))
	const onInput = (e: ChangeEvent<HTMLInputElement>) => {
		e.target.value = e.target.value?.replace(/[^\d]/, '')
		return e
	}

	const form = useRef<ISliderCaptcha>(null)

	// 获取验证码
	const getVerifyCode = (sliderCaptchaId: string) => {
		const mobile = props.addons.getValueByPath(props.phoneCodeKey)
		const mobileError = props.addons.getFieldError(props.phoneCodeKey)
		if (mobile) {
			if (!mobileError.length) {
				const request = props.codeType === '4' ? sendSmsCodeForCheck : sendSmsCode
				const params = {
					phoneNumber: mobile,
					smsCodeType: props.codeType.toString(),
					sliderCaptchaId,
					deviceKey: deviceKey || ''
				}
				setTrue()
				request(params)
					.then(() => {
						message.success(`短信已发送自您的手机号：${mobile}，请注意查收`)
						getTextMessage(60)
					})
					.finally(() => {
						setFalse()
					})
			}
		} else {
			props.addons.setErrorFields([{ name: props.phoneCodeKey, error: ['请输入11位手机号'] }])
		}
	}

	const getTextMessage = (time: number) => {
		setCountdown(time)
		const times = setInterval(() => {
			if (time) {
				time -= 1
				setCountdown(time)
			} else {
				clearInterval(times)
			}
		}, 1000)
	}

	useEffect(() => {
		if (countdown) {
			getTextMessage(countdown)
		}
	}, [])

	return (
		<div style={{ display: 'flex', width: '100%' }}>
			<SliderCaptcha onRequest={(e) => getVerifyCode(e || '0')} setLoadingTrue={setTrue} setLoadingFalse={setFalse} ref={form}/>
			<Input
				value={props.value}
				placeholder="请输入验证码"
				allowClear
				maxLength={6}
				onInput={onInput}
				onChange={props.onChange}
			/>
			<Button disabled={!!countdown} loading={loading} style={{ marginLeft: 16 }} onClick={() => form?.current?.silderInit()}>
				{countdown ? `${countdown}秒后` : ''}获取验证码
			</Button>
		</div>
	)
}

export default Index
