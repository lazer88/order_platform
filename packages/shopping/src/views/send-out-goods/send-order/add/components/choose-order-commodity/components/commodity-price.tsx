import { toPrice } from '@/utils'
import { FC } from '@shared/deps/react'
import React from '@shared/deps/react'

interface IProps {
	isEstimatedPrice?: boolean
	noPriceAvailable?: boolean
	isShowPrice?: boolean
	commodityPrice: number
}

const CommodityPrice: FC<IProps> = (props: IProps) => {
	const { isEstimatedPrice, noPriceAvailable, isShowPrice, commodityPrice } = props
	/*
        价格展示逻辑：
        1.noPriceAvailable为true，前端展示暂无二字
        2.noPriceAvailable为false，isShowPrice为true时,展示'--,--',
        3.isShowPrice为false或null时,展示commodityPrice
    */
	return (
		<>
			{isEstimatedPrice === true && (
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
			)}
			{(noPriceAvailable && '暂无') ||
				(isShowPrice === true && '￥--.--') ||
				(commodityPrice && toPrice(commodityPrice))}
		</>
	)
}

export default React.memo(CommodityPrice)
