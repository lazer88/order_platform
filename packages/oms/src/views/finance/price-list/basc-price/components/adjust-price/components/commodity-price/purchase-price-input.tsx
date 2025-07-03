import { Form, InputNumber } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { FC } from '@shared/deps/react'

interface IProps {
	currentPage: number
	initPurchasePrice?: number
	index: number
	size: number
}

const PurchasePrceInput: FC<IProps> = (props: IProps) => {
	const { currentPage, initPurchasePrice, index, size } = props
	const rowIndex = (currentPage - 1) * size + index
	return (
		<Form.Item
			shouldUpdate={(prev, current) =>
				prev.commodityAdjust?.[rowIndex]?.type !== current.commodityAdjust?.[rowIndex]?.type
			}
		>
			{({ getFieldValue }) => {
				const type = getFieldValue('commodityAdjust')?.[rowIndex]?.type
				return [10, 11].includes(type) ? (
					<Form.Item
						name={[rowIndex, 'purchasePrice']}
						rules={[
							{
								required: true,
								message: '请输入采购单价'
							}
						]}
					>
						<InputNumber
							placeholder="请输入"
							precision={2}
							min={0}
							max={99999999.99}
							style={{ width: '100%' }}
						/>
					</Form.Item>
				) : (
					<>{Number(initPurchasePrice ?? 0).toFixed(2)}</>
				)
			}}
		</Form.Item>
	)
}

export default React.memo(PurchasePrceInput, (oldProps, newProps) => {
	return JSON.stringify(oldProps) === JSON.stringify(newProps)
})
