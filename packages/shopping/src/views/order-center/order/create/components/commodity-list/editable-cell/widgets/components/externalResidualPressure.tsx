import { TProduct } from '@/views/order-center/order/create/interface';
import { Form, Input } from '@shared/deps/antd'
import React from '@shared/deps/react'

const Index: React.FC<{ id: string; index: number; dataIndex: string, record: TProduct, isFromConsult: boolean }> = props => {
    let { record, index, dataIndex, isFromConsult } = props
    return (
        !isFromConsult && props.record?.externalResidualPressureMax ? (
            <Form.Item
                name={[index, dataIndex]}
                rules={[
                    {
                        validator: async (rule, value, callback) => {
                            if (
                                value > record?.externalResidualPressureMax ||
                                value < record?.externalResidualPressureMin ||
                                !/^[1-9]\d*$/.test(value)
                            ) {
                                throw new Error(`请填写${record?.externalResidualPressureMin}~${record?.externalResidualPressureMax}区间的整数值，
												如非标商品则需要下咨询单咨询后下单`)
                            }
                        }
                    }
                ]}
            >
                <Input
                    placeholder={`请输入${record?.externalResidualPressureMin}~${record?.externalResidualPressureMax}的整数值`}
                    maxLength={20}
                ></Input>
            </Form.Item>
        ) : (
            <> --</>
        )
    )
}

export default React.memo(Index)
