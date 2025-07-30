import { Form, Popover } from '@shared/deps/antd'
import React, { FC, useMemo } from '@shared/deps/react'
import PriceTypeSelect from '../../../../price-type-select'
import { dict } from '../../../../../config'
import { ICommodityInfo, ICommodityTableItem } from '@/views/send-out-goods/send-order/add/interface'
import Template from '@/components/template'

interface IProps {
	record: ICommodityTableItem
	commodityInfo: ICommodityInfo
	index: number
	getPayableAmount: () => void
}

const CommodityPriceType: FC<IProps> = (props: IProps) => {
	const { record, commodityInfo, index, getPayableAmount } = props
	const {
		noPriceAvailable,
		isPriceTypeIsNone,
		specifiedPriceName,
		isShowPriceTypeOptions,
		commodityPriceType,
		priceType,
		orderType
	} = record ?? {}
	const { isOperate } = commodityInfo

	const content = useMemo(() => {
		return (
			<>
				{((noPriceAvailable === true || isPriceTypeIsNone === true) && '暂无') ||
					(priceType && priceType) || ( //  存在价格申请单时,要展示的价格类型
						<>
							<span>
								{dict.map.commodity_price_type?.find(
									(i: { label: string; value: string }) => i.value === commodityPriceType?.toString()
								)?.label || ''}
							</span>
							{specifiedPriceName && ( //  价格类型为指定价的展示
								<span>({specifiedPriceName})</span>
							)}
						</>
					)}
			</>
		)
	}, [noPriceAvailable, isPriceTypeIsNone, priceType, commodityPriceType, specifiedPriceName])

	return (
		<Template
			open={isShowPriceTypeOptions === true && !isOperate && orderType !== 4}
			fillers={
				<Popover content={content} placement="topLeft">
					{content}
				</Popover>
			}
		>
			<Form.Item name={[index, 'customizeType']} rules={[{ message: '请选择价格类型', required: true }]}>
				<PriceTypeSelect
					record={record}
					commodityInfo={commodityInfo}
					rowIndex={index}
					getPayableAmount={getPayableAmount}
				/>
			</Form.Item>
		</Template>
	)
}

export default React.memo(CommodityPriceType)
