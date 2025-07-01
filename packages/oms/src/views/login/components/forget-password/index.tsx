import { Button, Form, Input, FormInstance, message, Divider } from "antd"
import { UserOutlined, LockOutlined, PhoneOutlined, SafetyCertificateOutlined } from '@/assets/images/icons'
import { LoadingOutlined, LeftOutlined } from '@ant-design/icons'
import { characterLevel, CodeObject, ISendType, PasswordStrength, passwordStrengthValidator, regexp, setEncrypt } from "../../config"
import { ChangeEvent, useEffect } from "react"
import { customRegExp } from "@/utils"
import { retrievePassword } from "@/api/login"
import { SetState } from "ahooks/lib/useSetState"

interface props{
    forgotPasswordForm: FormInstance<any>
    setState: SetState<CodeObject>
    state: CodeObject
    getPhoneCodeVerify: (form: FormInstance, type: string, sendType: ISendType) => void
    countdown: number | undefined
}

export default (props: props) => {
    const { forgotPasswordForm, setState, state, getPhoneCodeVerify, countdown } = props
    // 修改密码
	const getForgotPassword = () => {
		forgotPasswordForm
			.validateFields()
			.then(({ newPassword, newPasswordConfirm, ...value }) => {
				const { passwordStrength } = state
				const password = setEncrypt(newPassword)
				const params = {
					newPassword: password,
					newPasswordConfirm: password,
					passwordStrength,
					...value
				}
				setState({ loginBtnLoading: true })
				retrievePassword(params)
					.then(() => {
						message.success('密码已修改、请前往登录')
						forgotPasswordForm.resetFields()
						setState({ forgotPassword: false })
					})
					.finally(() => {
						setState({ loginBtnLoading: false })
					})
			})
			.catch(() => { })
	}
    useEffect(() => {
        forgotPasswordForm?.resetFields()
    }, [])
    return (
        <Form className="forgot-password-form" form={forgotPasswordForm}>
            <div style={{ height: 0, pointerEvents: 'none', opacity: 0 }}>
                <Input.Password />
            </div>
            <Form.Item
                name="mobile"
                rules={[
                    {
                        validator: async (_, e) => {
                            if (!regexp.phoneCode.test(e)) {
                                throw new Error('请输入11位手机号')
                            }
                        }
                    }
                ]}
            >
                <Input
                    placeholder="请输入手机号"
                    allowClear
                    maxLength={11}
                    onInput={(e: ChangeEvent<HTMLInputElement>) => customRegExp(e, /[^\d]/g)}
                    prefix={<PhoneOutlined />}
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
                            customRegExp(e, /[^\da-zA-Z!#%&()*+,-./:;<>?@[\]^_`|~\u005c]/g)
                        }
                    />
                </Form.Item>
                <PasswordStrength strength={state.passwordStrength} />
            </div>
            <Form.Item
                name="newPasswordConfirm"
                hasFeedback
                rules={[
                    { required: true, message: '请再次输入新密码' },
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
                        customRegExp(e, /[^\da-zA-Z!#%&()*+,-./:;<>?@[\]^_`|~\u005c]/g)
                    }
                />
            </Form.Item>
            <div className="verify-item">
                <Form.Item name="code" rules={[{ required: true, min: 6, message: '请输入6位验证码' }]}>
                    <Input
                        placeholder="请输入验证码"
                        allowClear
                        maxLength={6}
                        prefix={<SafetyCertificateOutlined />}
                        onInput={(e: ChangeEvent<HTMLInputElement>) => customRegExp(e, /[^\d]/g)}
                    />
                </Form.Item>
                <Button
                    loading={state.verifyLoading}
                    disabled={state.forgetCodeVerifyDisabled}
                    style={{
                        minWidth: state.verifyLoading || countdown ? 136 : 102
                    }}
                    onClick={() => getPhoneCodeVerify(forgotPasswordForm, '2', 'forget')}
                >
                    {countdown ? `${countdown}秒后重新获取` : '获取验证码'}
                </Button>
            </div>
            <Button
                className="login-btn"
                type="primary"
                htmlType="submit"
                loading={state.forgotPasswordBtnLoading}
                onClick={getForgotPassword}
            >
                修改密码
            </Button>
            <Divider style={{ borderTopColor: 'rgba(180, 205, 255, 0.5)' }} />
            <Button
                className="login-return"
                type="text"
                icon={<LeftOutlined />}
                size="small"
                disabled={state.forgotPasswordBtnLoading || state.verifyLoading}
                onClick={() => setState({ forgotPassword: false })}
            >
                返回登录
            </Button>
        </Form>
    )
}