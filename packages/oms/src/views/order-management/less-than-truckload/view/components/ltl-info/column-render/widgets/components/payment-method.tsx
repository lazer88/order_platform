import { Form, Radio } from 'antd'
import React from 'react'

const Index: React.FC<{ id: string; index: number; dataIndex: string; logisticsCompany: string }> = props => {
	return (
		<Form.Item name={[props.index, props.dataIndex]} rules={[{ required: true, message: '请选择付款方式' }]}>
			<Radio.Group
				options={[
					{ label: '现付', value: 1 },
					{ label: '到付', value: 2 }
				]}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
