import { REG_EXP } from '@/const'
import { Col, DatePicker, Form, Input, InputNumber, Row, Select } from 'antd'
import { RangePickerProps } from 'antd/lib/date-picker'
import dayjs from 'dayjs'
import React from 'react'
import styles from './index.module.scss'
type Props = {
    formKey: number
    labelCol?: number
}
export default function index(props: Props) {
    console.log(props);

    let { formKey, labelCol } = props
    const disabledDate: RangePickerProps['disabledDate'] = current => {
        // Can not select days before today and today
        return current && current < dayjs().endOf('day')
    }
    return (
        <Row>
            <Col span={12}>
                <Form.Item labelCol={{ span: 9 }} label='长' name={[formKey, 'packagingLength']} rules={[{
                    validator: async (_: any, value: string) => {
                        console.log('value', value);

                        if (!/^\d+(\.\d{1,3})?$/.test(value)) {
                            throw new Error('只可输入数字，精准至小数点后3位。')
                        }
                    }
                }, { required: true, message: '' }]}>
                    <InputNumber placeholder='请输入' min={0} max={9999999999.99} suffix={<span className={styles.suffixLine}>mm</span>}></InputNumber>
                </Form.Item>
            </Col>
            <Col span={12}>
                <Form.Item labelCol={{ span: 9 }} label='宽' name={[formKey, 'packagingWidth']} rules={[{
                    validator: async (_: any, value: string) => {
                        if (!/^\d+(\.\d{1,3})?$/.test(value)) {
                            throw new Error('只可输入数字，精准至小数点后3位。')
                        }
                    }
                }, { required: true, message: '' }]}>
                    <InputNumber placeholder='请输入' min={0} max={9999999999.99} suffix={<span className={styles.suffixLine}>mm</span>}></InputNumber>
                </Form.Item>
            </Col>
            <Col span={12}>
                <Form.Item labelCol={{ span: 9 }} label='高' name={[formKey, 'packagingHeight']} rules={[{
                    validator: async (_: any, value: string) => {
                        if (!/^\d+(\.\d{1,3})?$/.test(value)) {
                            throw new Error('只可输入数字，精准至小数点后3位。')
                        }
                    }
                }, { required: true, message: '' }]}>
                    <InputNumber placeholder='请输入' min={0} max={9999999999.99} suffix={<span className={styles.suffixLine}>mm</span>}></InputNumber>
                </Form.Item>
            </Col>
            <Col span={12}>
                <Form.Item labelCol={{ span: 9 }} label='毛重' name={[formKey, 'packagingGrossWeight']} rules={[{
                    validator: async (_: any, value: string) => {
                        if (!/^\d+(\.\d{1,3})?$/.test(value)) {
                            throw new Error('只可输入数字，精准至小数点后3位。')
                        }
                    }
                }, { required: true, message: '' }]}>
                    <InputNumber placeholder='请输入' min={0} max={9999999999.99} suffix={<span className={styles.suffixLine}>kg</span>} ></InputNumber>
                </Form.Item>
            </Col>

            {/* <Form.Item noStyle name={[formKey, 'id']} >
                <Input style={{ visibility: 'hidden', position: 'absolute' }} />
            </Form.Item> */}
        </Row>
    )
}
