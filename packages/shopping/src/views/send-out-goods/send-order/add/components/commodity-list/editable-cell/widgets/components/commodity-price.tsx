import Template from '@/components/template'
import { toPrice } from '@/utils/common'
import { ICommodityTableItem } from '@/views/send-out-goods/send-order/add/interface'
import React, { FC } from '@shared/deps/react'

interface IProps {
	record: ICommodityTableItem
}

const CommodityPrice: FC<IProps> = (props: IProps) => {
	const { record } = props
	const { isEstimatedPrice, noPriceAvailable, isShowPrice, commodityPrice } = record ?? {}
	/*
        价格展示逻辑：
        1.noPriceAvailable为true，前端展示暂无二字
        2.noPriceAvailable为false，isShowPrice为true时,展示'--,--',
        3.isShowPrice为false或null时,展示commodityPrice
    */
	return (
		<>
			<Template open={isEstimatedPrice === true}>
				<span
					style={{
						border: '1px solid #f03c3c',
						borderRadius: '16px',
						padding: '2px 4px',
						color: '#F03C3C',
						background: '#fdebeb',
						marginRight: '6px'
					}}
				>
					预估
				</span>
			</Template>
			<span>
				{(noPriceAvailable === true && '暂无') ||
					(isShowPrice === true && '￥--.--') ||
					(commodityPrice && toPrice(Number(commodityPrice)))}
			</span>
		</>
	)
}

export default React.memo(CommodityPrice)
