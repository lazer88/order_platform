import { Form, Input } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { WidgetProps } from '../interface'

const Index: React.FC<WidgetProps> = props => {
	const logisticsCompany = Form.useWatch([props.id, props.index, 'logisticsCompany'])
	const required = useMemo(() => logisticsCompany !== '2' && props.isSelected, [logisticsCompany])
	return (
		<Form.Item name={[props.index, props.dataIndex]} rules={[{ required, message: '请输入物流单号' }]}>
			<Input placeholder="请输入物流单号" disabled={!props.isSelected} maxLength={256} allowClear />
		</Form.Item>
	)
}

export default React.memo(Index)
