import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType } = props
	const applicationQuantity = Form.useWatch([record.key, 'applicationQuantity'])

	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入申请数量'
			},
			{
				validator: async () => {
					if (
						applicationQuantity &&
						(record.code || record.orderCode) &&
						record.commodityTotalQty < applicationQuantity
					) {
						throw new Error(`不能大于下单数量`)
					}
				}
			}
		]
	}, [record.applicationQuantity, applicationQuantity])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.applicationQuantity}
			rules={required}>
			<InputNumber
				controls={false}
				precision={0}
				max={99999}
				min={1}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
