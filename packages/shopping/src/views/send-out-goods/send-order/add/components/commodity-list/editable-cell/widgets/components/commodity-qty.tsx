import { ICommodityInfo, ICommodityTableItem } from '@/views/send-out-goods/send-order/add/interface'
import { Form, Input } from '@shared/deps/antd'
import React, { FC } from '@shared/deps/react'
interface IProps {
	index: number
	record: ICommodityTableItem
	commodityInfo: ICommodityInfo
	getPayableAmount: () => void
}

const CommodityQty: FC<IProps> = (props: IProps) => {
	const { index, record, commodityInfo, getPayableAmount } = props
	const {
		commodityQty,
		notShippedQtySum,
		priceApplicationPriceListId,
		availableQty,
		commodityPriceType,
		specifiedPriceId,
		commodityCode,
		relatedFinanceQuotationPriceListId,
		relatedQuotationUnshippedQty
	} = record ?? {}
	const { isOperate, contractInfoId } = commodityInfo
	const isContractOrder = !!contractInfoId
	return (
		<Form.Item
			name={[index, 'commodityQty']}
			initialValue={commodityQty}
			rules={[
				{
					required: true,
					validator: async (rule, value) => {
						if (value > notShippedQtySum) {
							throw new Error('不能超过可申请数量')
						}
						if (
							!isContractOrder &&
							relatedFinanceQuotationPriceListId &&
							Number(value) > Number(relatedQuotationUnshippedQty)
						) {
							throw new Error('不能超过报价单未发数量')
						}
					}
				},
				({ getFieldValue }) => {
					const tableData = getFieldValue('commodityDetails')
					return {
						required: true,
						validator: async (rule, value) => {
							let totalCommodityQty = 0
							let totalCommodityRebateQty = 0 // 返利价数量
							tableData?.forEach(
								(i: {
									commodityQty: string
									availableQty: number
									priceApplicationPriceListId?: number
									commodityPriceType?: number
									specifiedPriceId?: number
									commodityCode?: string
								}) => {
									if (
										priceApplicationPriceListId === i?.priceApplicationPriceListId &&
										commodityCode === i?.commodityCode
									) {
										totalCommodityQty += Number(i.availableQty) ? Number(i.commodityQty) : 0 //  将关联了价格申请单的申请数量加起来，注意是同一个价格申请清单priceApplicationPriceListId
									}
									console.log('i', i)
									if (
										availableQty &&
										commodityPriceType === 4 &&
										i.commodityPriceType === commodityPriceType &&
										specifiedPriceId === i.specifiedPriceId &&
										commodityCode === i?.commodityCode // 且需要为同个商品
									) {
										totalCommodityRebateQty += Number(i.commodityQty) //  将关联了价格申请单的返利数量加起来，注意是同一个价格申请清单priceApplicationPriceListId
									}
								}
							)
							if (
								totalCommodityQty &&
								availableQty &&
								priceApplicationPriceListId &&
								totalCommodityQty > availableQty
							) {
								throw new Error('不能超过价格申请单可用数量')
							}
							if (availableQty && commodityPriceType === 4 && totalCommodityRebateQty > availableQty) {
								throw new Error('不能超过返利价格表可用数量')
							}
						}
					}
				},
				{
					validator: async (rule, value) => {
						if (/[^0-9]/.test(value)) {
							throw new Error('请输入数字')
						} else if (value && +value == 0) {
							throw new Error('最低数量不能小于1')
						}
					}
				},
				{ required: true, message: '请填写本次申请数量' }
			]}
		>
			<Input style={{ width: '80px' }} disabled={isOperate || undefined} onBlur={getPayableAmount}></Input>
		</Form.Item>
	)
}

export default React.memo(CommodityQty)
