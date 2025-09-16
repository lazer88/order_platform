import { Form, InputNumber } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { FC } from '@shared/deps/react'

interface IProps {
	currentPage: number
	initNum?: number
	index: number
	size: number
}

const PurchasePrceInput: FC<IProps> = (props: IProps) => {
	const { currentPage, initNum, index, size } = props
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
						name={[rowIndex, 'rebateNum']}
						rules={[
							{
								required: true,
								message: '请输入返利数量'
							}
						]}
					>
						<InputNumber
							placeholder="请输入"
							min={1}
							max={99999}
							precision={0}
							controls={false}
						/>
					</Form.Item>
				) : (
					<>{Number(initNum ?? 0).toFixed(2)}</>
				)
			}}
		</Form.Item>
	)
}

export default React.memo(PurchasePrceInput, (oldProps, newProps) => {
	return JSON.stringify(oldProps) === JSON.stringify(newProps)
})
