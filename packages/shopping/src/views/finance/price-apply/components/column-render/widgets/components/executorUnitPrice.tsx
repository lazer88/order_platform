import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface'


const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const executorUnitPrice = Form.useWatch(namePath ? [namePath, record.key, 'executorUnitPrice'] : [record.key, 'executorUnitPrice'])

	const required = useMemo(() => {
		return [
			{
				required: true,
				message: '请输入执行方单价'
			}
		]
	}, [record.executorUnitPrice, executorUnitPrice])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.executorUnitPrice}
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
