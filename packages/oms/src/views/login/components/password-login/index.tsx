import { Button, Checkbox, Form, FormInstance, Input, Spin } from '@shared/deps/antd'
import { UserOutlined, LockOutlined, PhoneOutlined, SafetyCertificateOutlined } from '@/assets/images/icons'
import { ChangeEvent } from '@shared/deps/react'
import { customRegExp } from "@/utils/common"
import { LoadingOutlined, LeftOutlined } from '@ant-design/icons'
import { CodeObject, passwordExp } from "../../config"
import { SetState } from '@shared/deps/ahooks'

interface props {
    nameAndPasswordForm: FormInstance<any>
    state: CodeObject
    getImageVerify: () => void
    setState: SetState<CodeObject>
    isLogin: boolean
    getNameAndPasswordLogin: () => void
    isModalOpen: boolean
    showModal: () => void
    setisLogin: React.Dispatch<React.SetStateAction<boolean>>
}

export default (props: props) => {
    const { nameAndPasswordForm, state, getImageVerify, setState, isLogin, getNameAndPasswordLogin, isModalOpen, showModal, setisLogin } = props
    return (
        <Form name="name-and-password-login" form={nameAndPasswordForm}>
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
                <Input placeholder="请输入账号" allowClear maxLength={16} prefix={<UserOutlined />} />
            </Form.Item>
            <Form.Item
                name="password"
                hasFeedback
                rules={[
                    { required: true, message: '请输入密码' },
                    {
                        validator: async (_, value: string) => {
                            if (value && value.length < 6) {
                                throw new Error('请输入6-24位密码')
                            }
                        }
                    }
                ]}>
                <Input.Password
                    placeholder="请输入密码"
                    allowClear
                    maxLength={16}
                    prefix={<LockOutlined />}
                    onInput={(e: ChangeEvent<HTMLInputElement>) =>
                        customRegExp(e, passwordExp)
                    }
                />
            </Form.Item>
            <div className="verify-item">
                <Form.Item
                    name="code"
                    hasFeedback
                    rules={[
                        {
                            required: true,
                            message: '请输入验证码'
                        },
                        {
                            validator: async (_, e) => {
                                if (e && !/^(?:0|(?:-?[1-9]\d*))$/.test(e)) {
                                    throw new Error('请输入一个整数')
                                }
                            }
                        }
                    ]}
                >
                    <Input
                        placeholder="请输入验证码"
                        allowClear
                        maxLength={3}
                        prefix={<SafetyCertificateOutlined />}
                        onInput={(e: ChangeEvent<HTMLInputElement>) => {
                            e.target.value = e.target.value
                                .replace(/[^\d-]/g, '')
                                .replace(/(\d-)/, e => e.replace(/[^\d]/, ''))
                                .replace(/(-0)/, '-')
                                .replace(/(--)/, '-')
                            return e
                        }}
                        style={{ flex: 'auto' }}
                    />
                </Form.Item>
                <Spin spinning={state.verifyLoading} indicator={<LoadingOutlined />} style={{ height: 32 }}>
                    <img src={state.imageVerify} alt="验证码" onClick={getImageVerify} />
                </Spin>
            </div>

            <p style={{ textAlign: 'right' }}>
                <Button
                    type="link"
                    size="small"
                    disabled={state.loginBtnLoading || state.verifyLoading}
                    style={{ padding: 0, borderWidth: 0, fontSize: 18 }}
                    onClick={() => setState({ forgotPassword: true, passwordStrength: 0 })}
                >
                    忘记密码?
                </Button>
            </p>
            <Button
                disabled={isLogin}
                className="login-btn"
                type="primary"
                htmlType="submit"
                loading={state.loginBtnLoading}
                onClick={getNameAndPasswordLogin}
            >
                登录
            </Button>
            <Form.Item name="isread" rules={[{ required: true, message: '' }]} style={{ marginTop: '24px' }}>
                <Checkbox.Group
                    options={[
                        {
                            label: (
                                <>
                                    <span style={{ color: '#666666' }}>
                                        我已阅读并同意格力营销一体化平台
                                        <span style={{ color: '#3542B9' }} onClick={() => showModal()}>
                                            《隐私协议》
                                        </span>
                                    </span>
                                </>
                            ),
                            value: 1
                        }
                    ]}
                    onChange={(e: any) => {
                        if (isModalOpen === false) {
                            e.includes(1) ? setisLogin(false) : setisLogin(true)
                        } else {
                            e.includes(1)
                                ? nameAndPasswordForm?.setFieldsValue({ isread: [] })
                                : nameAndPasswordForm?.setFieldsValue({ isread: [1] })
                        }
                    }}
                ></Checkbox.Group>
            </Form.Item>
        </Form>
    )
}