import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const adjustPrice = Form.useWatch(namePath ? [namePath, record.key, 'adjustPrice'] : [record.key, 'adjustPrice'])
	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入定价单价'
			},
		]
	}, [record.adjustPrice, adjustPrice])


	return (
		<Form.Item
			name={[record.key, 'adjustPrice']}
			initialValue={record.adjustPrice}
			rules={required}>
			<InputNumber
				disabled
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
