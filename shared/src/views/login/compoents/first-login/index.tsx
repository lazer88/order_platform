import { Button, Form, Input, FormInstance, message } from 'antd'
import { ChangeEvent } from 'react'

import { characterLevel, CodeObject, customRegExp, passwordExp, newPasswordExp, PasswordStrength, passwordStrengthValidator, setEncrypt } from "../../config"
import { SetState } from 'ahooks/lib/useSetState'
import { User, ILoginIcon, IResponseData } from "../../interface"
import { UserOutlined, LockOutlined, PhoneOutlined } from '../../icons'

interface props{
    forgotPasswordForm: FormInstance<any>
    setState: SetState<CodeObject>
    state: CodeObject
    nameAndPasswordForm: FormInstance<any>
    setIsFirstLogin: React.Dispatch<React.SetStateAction<boolean>>
    userState: User | undefined
    closeLoginState: () => Promise<void>
    setIsNotAllowPass: React.Dispatch<React.SetStateAction<boolean>>
    updateType: 'first' | 'change'
    updatePassword: (data: object) => Promise<IResponseData<any>>
    userNameChangeMobil?: boolean
}

export default (props: props) => {
    const { forgotPasswordForm, setState, state, nameAndPasswordForm, setIsFirstLogin, userState, closeLoginState, setIsNotAllowPass, updateType, updatePassword, userNameChangeMobil } = props
    
    // 首次登录修改密码 || 密码强度弱要修改密码
	const firstPasswordFinish = () => {
		forgotPasswordForm
			.validateFields()
			.then(({ username, password, newPassword, newPasswordConfirm, mobile,...value }) => {
				const { passwordStrength } = state
				// const password = setEncrypt(newPassword)
				const params = {
					id: userState?.id,
					oldPassword: setEncrypt(password),
					newPassword: setEncrypt(newPassword),
					newPasswordConfirm: setEncrypt(newPasswordConfirm),
					passwordStrength,
					updatePasswordType: updateType === 'first' ? 2 : 1,
					username,
                    mobile
				}
				setState({ loginBtnLoading: true })
				updatePassword(params)
					.then(() => {
                        message.success('密码已修改、请前往登录')
						// 退出登录
						closeLoginState().then(() => {
                            setTimeout(() => {
                                setIsFirstLogin(false)
                                setIsNotAllowPass(false)
                                Object.keys(localStorage)
                                    .filter(key =>  /(shopping)/.test(key) && key !== 'shopping-device-key')
                                    .map(key => {
                                        localStorage.removeItem(key)
                                        // sessionStorage.removeItem(key)
                                    })
                                
                                forgotPasswordForm.resetFields()
                                nameAndPasswordForm.resetFields()
                                setState({ forgotPassword: false })
                                window.location.reload()
                            }, 3000);
						})
					})
					.finally(() => {
						setState({ loginBtnLoading: false })
					})
			})
			.catch(() => { })
	}
    return (
        <Form className="forgot-password-form" form={forgotPasswordForm}>
            <div style={{ height: 0, pointerEvents: 'none', opacity: 0 }}>
                <Input.Password />
            </div>
            <div style={{ color: '#ff4d4f' }}>修改密码后即可登录系统进行使用</div>
            <Form.Item
                name={userNameChangeMobil ? 'showMobile' : 'username'}
                hasFeedback
                rules={[
                    {
                        required: true,
                        min: 4,
                        message: '请输入账号'
                    },
                    {
                        validator: async (_, value) => {
                            if (
                                value?.length >= 4 &&
                                /[^\w\u4E00-\u9FA5~!@#$%^&*()_+`\-={}\[\]|\\:";'<>?,./]/.test(value)
                            ) {
                                throw new Error('请输入中文、大小写字母、数字、半角符号')
                            }
                        }
                    }
                ]}
            >
                <Input
                    placeholder="请输入账号"
                    disabled
                    allowClear
                    maxLength={16}
                    prefix={userNameChangeMobil ? <PhoneOutlined /> :<UserOutlined />}
                />
            </Form.Item>
            <Form.Item name="mobile" hidden>
                <Input />
            </Form.Item>
            <Form.Item
                name="password"
                hasFeedback
                rules={[
                    { required: true, message: '请输入原密码' },
                    {
                        validator: async (_, value: string) => {
                            if (value && value.length < 6) {
                                throw new Error('请输入6-24位密码')
                            }
                        }
                    }
                ]}
            >
                <Input.Password
                    placeholder="请输入密码"
                    allowClear
                    maxLength={24}
                    prefix={<LockOutlined />}
                    onInput={(e: ChangeEvent<HTMLInputElement>) =>
                        customRegExp(e, passwordExp)
                    }
                />
            </Form.Item>
            <div>
                <Form.Item
                    name="newPassword"
                    hasFeedback
                    rules={[
                        { required: true, message: '请输入新密码' },
                        {
                            validator: async (_, value) => {
                                const passwordConfirm =
                                    forgotPasswordForm.getFieldValue('newPasswordConfirm')
                                const oldPassword = forgotPasswordForm.getFieldValue('password')
                                if (value) {
                                    if (value?.length >= 8 && passwordConfirm) {
                                        if (value === passwordConfirm) {
                                            forgotPasswordForm.setFields([
                                                { name: 'newPasswordConfirm', errors: [] }
                                            ])
                                        } else {
                                            forgotPasswordForm.setFields([
                                                {
                                                    name: 'newPasswordConfirm',
                                                    errors: ['两次密码输入不一致，请重新输入']
                                                }
                                            ])
                                        }
                                    }
                                    if(value && value === oldPassword){
                                        throw new Error('新密码不能与原密码相同')
                                    }
                                    passwordStrengthValidator(value, setState)
                                } else {
                                    setState({ passwordStrength: 0 })
                                }
                            }
                        }
                    ]}
                >
                    <Input.Password
                        placeholder="请输入新密码"
                        allowClear
                        maxLength={16}
                        prefix={<LockOutlined />}
                        onInput={(e: ChangeEvent<HTMLInputElement>) =>
                            customRegExp(e, newPasswordExp)
                        }
                    />
                </Form.Item>
                <PasswordStrength strength={state.passwordStrength} />
            </div>
            <Form.Item
                name="newPasswordConfirm"
                hasFeedback
                rules={[
                    { required: true, message: '请再次输入密码' },
                    {
                        validator: async (_, value) => {
                            const pasword = forgotPasswordForm.getFieldValue('newPassword')
                            const character = characterLevel(value)
                            if(value && character < 3){
                                throw new Error('密码需包含大写字母、小写字母、标点符号、数字中至少3种')
                            }else if (value && value?.length < 8) {
                                throw new Error('请输入8-16位英文大小写字母、数字及标点符号。')
                            } else if (value && value !== pasword) {
                                throw new Error('两次密码输入不一致，请重新输入')
                            }
                        }
                    }
                ]}
            >
                <Input.Password
                    placeholder="请再次输入新密码"
                    allowClear
                    maxLength={16}
                    prefix={<LockOutlined />}
                    onInput={(e: ChangeEvent<HTMLInputElement>) =>
                        customRegExp(e, newPasswordExp)
                    }
                />
            </Form.Item>
            <Button
                className="login-btn"
                type="primary"
                htmlType="submit"
                loading={state.forgotPasswordBtnLoading}
                onClick={firstPasswordFinish}
            >
                修改密码
            </Button>
        </Form>
    )
}