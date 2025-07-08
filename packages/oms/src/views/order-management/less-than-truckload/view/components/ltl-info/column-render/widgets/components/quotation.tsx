import { Form, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'

const Index: React.FC<{ id: string; index: number; dataIndex: string; logisticsCompany: string }> = props => {
	const logisticsCompany = Form.useWatch([props.id, props.index, 'logisticsCompany'])

	const required = useMemo(() => {
		return !(props.logisticsCompany === 'SF' || logisticsCompany === '2')
	}, [props.logisticsCompany, logisticsCompany])

	return (
		<Form.Item name={[props.index, props.dataIndex]} rules={[{ required, message: '请输入报价' }]}>
			<InputNumber placeholder={'请输入报价'} min={0.01} max={100000.99} precision={2} />
		</Form.Item>
	)
}

export default React.memo(Index)
