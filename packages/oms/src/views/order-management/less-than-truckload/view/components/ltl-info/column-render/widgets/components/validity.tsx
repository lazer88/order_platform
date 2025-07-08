import { Form, Input } from 'antd'
import React, { useMemo } from 'react'

const Index: React.FC<{ id: string; index: number; dataIndex: string; logisticsCompany: string }> = props => {
	const logisticsCompany = Form.useWatch([props.id, props.index, 'logisticsCompany'])

	const required = useMemo(() => {
		return !(props.logisticsCompany === 'SF' || logisticsCompany === '2')
	}, [props.logisticsCompany, logisticsCompany])

	return (
		<Form.Item name={[props.index, props.dataIndex]} rules={[{ required, message: '请输入时效' }]}>
			<Input placeholder="请输入时效" maxLength={12} allowClear />
		</Form.Item>
	)
}

export default React.memo(Index)
