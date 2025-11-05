import { Form, Input, InputNumber } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { FC } from '@shared/deps/react'
import { IBasicAdjustTableItem } from '../../../../interface'

interface IProps {
	currentPage: number
	initPricingCode?: number
	index: number
	size: number
	checkPricingCode: (record: IBasicAdjustTableItem, key: number, value: string) => void
}

const PriceInput: FC<IProps> = (props: IProps) => {
	const { currentPage, initPricingCode, checkPricingCode, index, size } = props
	const rowIndex = (currentPage - 1) * size + index
	return (
		<Form.Item
			shouldUpdate={(prev, current) =>
				prev.commodityAdjust?.[rowIndex]?.type !== current.commodityAdjust?.[rowIndex]?.type
			}
		>
			{({ getFieldValue }) => {
				const record = getFieldValue('commodityAdjust')?.[rowIndex]
				if (!record || typeof record.type === 'undefined') return '--';
				return [10, 11].includes(record.type) ? (
					<Form.Item
						name={[rowIndex, 'pricingCode']}
					>
						<Input
							maxLength={100}
							placeholder="请输入"
							style={{ width: '160px' }}
							onBlur={(e) => {
								const trimmed = e.target.value.trim();
								if (trimmed) {
									checkPricingCode(record, rowIndex, trimmed);
								}

							}}
						/>
					</Form.Item>
				) : (
					<>{initPricingCode ? initPricingCode : '--'}</>
				)
			}}
		</Form.Item>
	)
}

export default React.memo(PriceInput, (oldProps, newProps) => {
	return JSON.stringify(oldProps) === JSON.stringify(newProps)
})
