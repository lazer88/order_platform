import React, { useEffect, ChangeEvent } from '@shared/deps/react'
import { useBoolean, useLocalStorageState } from '@shared/deps/ahooks'
import { FormInstance } from '@/components/form-render'
import { sendSmsCode, sendSmsCodeForCheck } from '@/api/basics/user'
import { Input, Button, message } from '@shared/deps/antd'

interface IProps {
	value?: string
	phoneCodeKey: string
	codeType: number
	addons: FormInstance
	onChange: (e: ChangeEvent<HTMLInputElement>) => void
}

const Index: React.FC<IProps> = props => {
	const [loading, { setFalse, setTrue }] = useBoolean(false)
	const [countdown, setCountdown] = useLocalStorageState<number | undefined>('phone-code-verify-countdown')
	const onInput = (e: ChangeEvent<HTMLInputElement>) => {
		e.target.value = e.target.value?.replace(/[^\d]/, '')
		return e
	}

	// 获取验证码
	const getVerifyCode = () => {
		const mobile = props.addons.getValueByPath(props.phoneCodeKey)
		const mobileError = props.addons.getFieldError(props.phoneCodeKey)
		if (mobile) {
			if (!mobileError.length) {
				const request = props.codeType === 4 ? sendSmsCodeForCheck : sendSmsCode
				const params = new FormData()
				params.append('phoneNumber', mobile)
				params.append('smsCodeType', props.codeType.toString())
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
			<Input
				value={props.value}
				placeholder="请输入验证码"
				allowClear
				maxLength={6}
				onInput={onInput}
				onChange={props.onChange}
			/>
			<Button disabled={!!countdown} loading={loading} style={{ marginLeft: 16 }} onClick={getVerifyCode}>
				{countdown ? `${countdown}秒后` : ''}获取验证码
			</Button>
		</div>
	)
}

export default Index
