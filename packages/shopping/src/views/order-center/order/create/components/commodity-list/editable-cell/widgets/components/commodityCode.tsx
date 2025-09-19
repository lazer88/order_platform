import { TProduct } from '@/views/order-center/order/create/interface';
import { Form, Input } from '@shared/deps/antd'
import React from '@shared/deps/react'

const Index: React.FC<{ id: string; index: number; dataIndex: string, record: TProduct }> = props => {
    const ValueShow = ({ value }: any) => {
        return value ?? '--'
    }
    return (
        <Form.Item name={[props.index, props.dataIndex]} rules={[
            {
                validator: async (rule, value, callback) => {

                    if (!value && props?.record?.isDeliveryOnOrder) {
                        throw new Error('没有商品编码，不能发货')
                    }
                }
            }
        ]}>
            <ValueShow></ValueShow>
        </Form.Item>
    )
}

export default React.memo(Index)
