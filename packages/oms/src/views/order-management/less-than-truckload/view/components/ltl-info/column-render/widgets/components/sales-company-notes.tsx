import { Form, Input } from 'antd'
import React from 'react'

const Index: React.FC<{ id: string; index: number; dataIndex: string; logisticsCompany: string }> = props => {
	return (
		<Form.Item name={[props.index, props.dataIndex]}>
			<Input placeholder="请输入销司备注" maxLength={200} allowClear />
		</Form.Item>
	)
}

export default React.memo(Index)
