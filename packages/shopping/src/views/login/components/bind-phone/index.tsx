import { Button, Checkbox, Divider, Form, FormInstance, Input, Spin } from '@shared/deps/antd'
import { ChangeEvent, useEffect } from '@shared/deps/react'
// import { customRegExp } from "@/utils/common"
import { CodeObject, ISendType, regexp } from "../../config"
import { SetState } from '@shared/deps/ahooks'
import {
	LockOutlined,
	SafetyCertificateOutlined,
	PhoneOutlined,
	LeftOutlined,
    UserOutlined
} from '@ant-design/icons'
import { customRegExp } from "@/utils/common"
// import { customRegExp } from "@/utils"

interface props {
    username?: string
    bindPhoneForm: FormInstance<any>
    state: CodeObject
    countdown: number | undefined
    getPhoneCodeVerify: (form: FormInstance, type: string, sendType: ISendType) => void
    bindPhoneMethod: () => void
    setBindValue: SetState<{
        open: boolean;
        showBindForm: boolean;
    }>
}

export default (props: props) => {
    const { bindPhoneForm, state, countdown, getPhoneCodeVerify, bindPhoneMethod, setBindValue, username } = props
    useEffect(() => {
        bindPhoneForm.setFieldValue('username', username)
    }, [username])
    return (
        <Form name="phone-code-login" form={bindPhoneForm} style={{ marginTop: '20px' }}>
            <Form.Item
                name="username"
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
                    prefix={<UserOutlined />}
                />
            </Form.Item>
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
                    onInput={(e: ChangeEvent<HTMLInputElement>) => customRegExp(e, /[^\d]/)}
                    prefix={<PhoneOutlined />}
                />
            </Form.Item>
            <div className="verify-item">
                <Form.Item name="code" rules={[{ required: true, min: 6, message: '请输入6位验证码' }]}>
                    <Input
                        placeholder="请输入验证码"
                        allowClear
                        maxLength={6}
                        prefix={<SafetyCertificateOutlined />}
                        onInput={(e: ChangeEvent<HTMLInputElement>) => customRegExp(e, /[^\d]/)}
                    />
                </Form.Item>
                <Button
                    loading={state.verifyLoading}
                    disabled={state.bindCodeVerifyDisabled}
                    style={{ minWidth: state.verifyLoading || countdown ? 180 : 122 }}
                    onClick={() => getPhoneCodeVerify(bindPhoneForm, '3', 'bind')}
                >
                    {countdown ? `${countdown}秒后` : ''}
                    获取验证码
                </Button>
            </div>

            <Button
                // disabled={isPhoneLogin}
                // className="login-btn"
                style={{ width: '100%', height: '40px', borderRadius: '5px', marginTop: '80px' }}
                type="primary"
                htmlType="submit"
                loading={state.loginBtnLoading}
                onClick={bindPhoneMethod}
            >
                绑定
            </Button>
            <Divider style={{ borderTopColor: 'rgba(180, 205, 255, 0.5)' }} />
            <Button
                className="login-return"
                type="text"
                icon={<LeftOutlined />}
                // icon={<img src={icons[`./images/arrow.svg`].default} alt="" />}
                size="small"
                disabled={state.forgotPasswordBtnLoading || state.verifyLoading}
                onClick={() => {
                    setBindValue({ showBindForm: false })
                    bindPhoneForm.resetFields()
                }}
            >
                <span style={{ marginLeft: '4px' }}>返回登录</span>
            </Button>
        </Form>
    )
}