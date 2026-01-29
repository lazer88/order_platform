import { Button, Checkbox, Form, FormInstance, Input, Spin } from '@shared/deps/antd'
import { UserOutlined, LockOutlined, PhoneOutlined, SafetyCertificateOutlined } from '@/assets/images/icons'
import { ChangeEvent } from '@shared/deps/react'
import { customRegExp } from "@/utils/common"
import { LoadingOutlined, LeftOutlined } from '@ant-design/icons'
import { CodeObject, ISendType, regexp } from "../../config"

interface props{
    phoneCodeVerifyForm: FormInstance<any>
    state: CodeObject
    isModalOpen: boolean
    showModal: () => void
    countdown:  number | undefined
    getPhoneCodeVerify:  (form: FormInstance, type: string, sendType: ISendType) => void
    isPhoneLogin: boolean
    getPhoneCodeLogin: () => void
    setisPhoneLogin: React.Dispatch<React.SetStateAction<boolean>>
}

export default (props: props) => {
    const { phoneCodeVerifyForm, state, isModalOpen, showModal, countdown, getPhoneCodeVerify, isPhoneLogin, getPhoneCodeLogin, setisPhoneLogin } = props
    return (
        <Form name="phone-code-login" form={phoneCodeVerifyForm}>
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
                    disabled={state.phoneCodeVerifyDisabled}
                    style={{ minWidth: state.verifyLoading || countdown ? 180 : 122 }}
                    onClick={() => getPhoneCodeVerify(phoneCodeVerifyForm, '1', 'login')}
                >
                    {countdown ? `${countdown}秒后` : ''}
                    获取验证码
                </Button>
            </div>

            <Button
                disabled={isPhoneLogin}
                className="login-btn"
                type="primary"
                htmlType="submit"
                loading={state.loginBtnLoading}
                onClick={getPhoneCodeLogin}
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
                            e.includes(1) ? setisPhoneLogin(false) : setisPhoneLogin(true)
                        } else {
                            e.includes(1)
                                ? phoneCodeVerifyForm?.setFieldsValue({ isread: [] })
                                : phoneCodeVerifyForm?.setFieldsValue({ isread: [1] })
                        }
                    }}
                ></Checkbox.Group>
            </Form.Item>
        </Form>
    )
}