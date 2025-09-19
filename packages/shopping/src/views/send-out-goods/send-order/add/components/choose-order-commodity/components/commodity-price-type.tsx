import { FC, useMemo } from '@shared/deps/react'
import { dict } from '../../../config'
import React from '@shared/deps/react'
import { Popover } from '@shared/deps/antd'

interface IProps {
	noPriceAvailable?: boolean
	priceType: string
	commodityPriceType: number
	specifiedPriceName: string
}

const CommodityPriceType: FC<IProps> = (props: IProps) => {
	const { noPriceAvailable, priceType, commodityPriceType, specifiedPriceName } = props
	//  优先级：noPriceAvailable>isPriceTypeIsNone>priceType>specifiedPriceType>commodityPriceType
	const content = useMemo(() => {
		return (
			<>
				{(noPriceAvailable === true && '暂无') || (priceType && priceType) || (
					<>
						<span>
							{dict.map.commodity_price_type?.find(
								(i: { label: string; value: number }) => i.value == commodityPriceType
							)?.label || ''}
						</span>
						{specifiedPriceName && <span>({specifiedPriceName})</span>}
					</>
				)}
			</>
		)
	}, [noPriceAvailable, priceType, specifiedPriceName, commodityPriceType])
	
	return (
		<Popover content={content} placement="topLeft">
			{content}
		</Popover>
	)
}

export default React.memo(CommodityPriceType)
