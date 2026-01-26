import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const contractUnitPrice = Form.useWatch(namePath ? [namePath, record.key, 'contractUnitPrice'] : [record.key, 'contractUnitPrice'])

	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入合同单价'
			}
		]
	}, [record.contractUnitPrice, contractUnitPrice])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.contractUnitPrice}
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
