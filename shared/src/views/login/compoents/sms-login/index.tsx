import { SetState } from '@shared/deps/ahooks';
import { Button, Form, FormInstance, Input, Modal } from '@shared/deps/antd'
import modules from '../../index.module.scss'
import { ChangeEvent } from '@shared/deps/react';
import { CodeObject, ISendType, customRegExp } from "../../config";
import { CODETYPE } from '../../interface';

type SmsValue = {
    open: boolean;
    phone: string;
}

interface Props {
    smsValue: SmsValue
    setSmsValue: SetState<SmsValue>
    smsForm: FormInstance<any>
    deviceKeyLogin: () => void
    state: CodeObject
    countType: Record<
        string,
        {
            count: number | undefined
            setData: (time?: number | undefined) => void
            disabledName:
            | 'phoneCodeVerifyDisabled'
            | 'forgetCodeVerifyDisabled'
            | 'bindCodeVerifyDisabled'
            | 'doubleCodeVerifyDisabled'
        }
    >
    getPhoneCodeVerify: (form: FormInstance, type: string, sendType: ISendType, sliderCaptchaId: string) => void
}

export default (props: Props) => {
    const { smsValue, setSmsValue, smsForm, deviceKeyLogin, state, countType, getPhoneCodeVerify } = props
    return (
        <Modal
            width={450}
            title={
                <>
                    <div style={{ fontWeight: 'bold' }}>
                        短信验证码
                        <span style={{ fontSize: 12, fontWeight: 'normal', marginLeft: '20px' }}>
                            (向{`${smsValue?.phone?.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}`}发送验证码)
                        </span>
                    </div>
                </>
            }
            open={smsValue?.open}
            onCancel={() => {
                setSmsValue({ open: false })
                smsForm.resetFields()
            }}
            onOk={() => deviceKeyLogin()}
        >
            <div className={modules.sms}>
                <Form name="sms-login" form={smsForm} style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Form.Item
                        label="验证码"
                        name="smsCodeForTwoFactor"
                        rules={[{ required: true, min: 6, message: '请输入6位验证码' }]}
                    >
                        <Input
                            placeholder="请输入验证码"
                            allowClear
                            maxLength={6}
                            // prefix={<SafetyCertificateOutlined />}
                            // prefix={<img src={icons[`./images/code.svg`].default} alt="" />}
                            onInput={(e: ChangeEvent<HTMLInputElement>) => customRegExp(e, /[^\d]/)}
                        />
                    </Form.Item>
                    <Button
                        loading={state.verifyLoading}
                        disabled={state.doubleCodeVerifyDisabled}
                        style={{ minWidth: state.verifyLoading || countType.double.count ? 160 : 122 }}
                        onClick={() => {
                            getPhoneCodeVerify(smsForm, CODETYPE.DOUBLE, 'double', '0')
                        }}
                    >
                        {countType.double.count ? `${countType.double.count}秒后` : ''}
                        获取验证码
                    </Button>
                </Form>
            </div>
        </Modal>
    )
}