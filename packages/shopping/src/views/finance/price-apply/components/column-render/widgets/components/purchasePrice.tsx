import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'


const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const purchasePrice = Form.useWatch(namePath ? [namePath, record.key, 'purchasePrice'] : [record.key, 'purchasePrice'])

	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入采购价'
			},
		]
	}, [record.purchasePrice, purchasePrice])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.purchasePrice}
			rules={required}>
			<InputNumber
				controls={false}
				placeholder='请输入'
				precision={2}
				min={0.01}
				max={99999999.99}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
