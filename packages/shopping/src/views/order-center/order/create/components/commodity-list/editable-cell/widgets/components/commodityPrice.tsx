import { Form, Input } from '@shared/deps/antd'
import React from '@shared/deps/react'
import modules from '../../../../../index.module.scss'
import { TOrderState, TProduct } from '@/views/order-center/order/create/interface';
import { ORDER_TYPE } from '@/views/order-center/order/create/newConfig';
import { toPrice } from '@/utils';

const Index: React.FC<{ id: string; index: number; dataIndex: string; record: TProduct; state: TOrderState; detail?: any }> = props => {
    let { index, record, state, detail } = props
    console.log(props);
    const PriceShow = (props: any) => {
        console.log(props);

        const { commodityPrice, priceApplicationNature } = props?.value ?? {}
        // console.log('commodityPrice', props, commodityPrice)
        return (
            <span>
                {Number(priceApplicationNature) === 2 ? <span className={modules.nature}>预估</span> : ''}
                <span style={{ color: '#F1761C' }}>
                    {(!commodityPrice && commodityPrice !== '') ||
                        (!record.canPay &&
                            state?.placeOrderType != 2 &&
                            !state?.isEdit &&
                            state?.orderType !== ORDER_TYPE.SECOND_ORDER) ||
                        (!record.canPay &&
                            state?.isEdit &&
                            !detail?.contractInfoId &&
                            state?.orderType !== ORDER_TYPE.SECOND_ORDER)
                        ? '暂无'
                        : commodityPrice
                            ? '￥' + toPrice(commodityPrice)
                            : '￥--.--'}
                </span>
            </span>
        )
    }
    return (
        <Form.Item
            name={[index]}
            rules={[
                {
                    validator: async (rule, value, callback) => {
                        if (
                            state?.orderType == ORDER_TYPE.SECOND_ORDER &&
                            !value?.commodityPrice &&
                            value?.commodityPrice !== '' &&
                            !value?.priceApplicationId
                        ) {
                            throw new Error('当前商品无价格，无法下单')
                        }
                    }
                }
            ]}
        >
            <PriceShow></PriceShow>
        </Form.Item>
    )
}

export default React.memo(Index)
