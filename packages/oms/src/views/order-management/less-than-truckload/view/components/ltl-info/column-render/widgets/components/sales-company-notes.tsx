import { Form, Input } from '@shared/deps/antd'
import React from '@shared/deps/react'

const Index: React.FC<{ id: string; index: number; dataIndex: string; logisticsCompany: string }> = props => {
	return (
		<Form.Item name={[props.index, props.dataIndex]}>
			<Input placeholder="请输入销司备注" maxLength={200} allowClear />
		</Form.Item>
	)
}

export default React.memo(Index)
