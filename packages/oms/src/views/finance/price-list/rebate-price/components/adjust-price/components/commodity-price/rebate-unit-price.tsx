import { Form, InputNumber } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { FC } from '@shared/deps/react'

interface IProps {
	currentPage: number
	initPrice?: number
	index: number
	size: number
}

const PriceInput: FC<IProps> = (props: IProps) => {
	const { currentPage, initPrice, index, size } = props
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
						name={[rowIndex, 'rebateUnitPrice']}
						rules={[
							{
								required: true,
								message: '请输入返利单价'
							}
						]}
					>
						<InputNumber
							placeholder="请输入"
							min={0.01}
							max={99999999.99}
							precision={2}
							controls={false}
						/>
					</Form.Item>
				) : (
					<>{initPrice ? Number(initPrice ?? 0).toFixed(2) : '--'}</>
				)
			}}
		</Form.Item>
	)
}

export default React.memo(PriceInput, (oldProps, newProps) => {
	return JSON.stringify(oldProps) === JSON.stringify(newProps)
})
