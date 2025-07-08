import { Form } from '@shared/deps/antd'
import { FC, FunctionComponent } from '@shared/deps/react'
import { PRODUCTION_CODE_STATUS } from "../search-list/config"

// 用于获取当前维度下是否有规格选项，导出对应价格
export const FormSpecPriceWrapper: FC<{
	commodityKey: number
	children: FunctionComponent
}> = ({ commodityKey, children }) => {
	return (
		<Form.Item
			noStyle
			shouldUpdate={(prevValues, currentValues) =>
				prevValues[commodityKey]?.productionCodeId !== currentValues[commodityKey]?.productionCodeId
			}
		>
			{({ getFieldValue }) => {
				const formRecord = getFieldValue([commodityKey])
				const { applicationDimension, specPrice, price } = formRecord ?? {}
				const newPrice = applicationDimension === PRODUCTION_CODE_STATUS.APPOINT ? specPrice : price
				return children(newPrice)
			}}
		</Form.Item>
	)
}
