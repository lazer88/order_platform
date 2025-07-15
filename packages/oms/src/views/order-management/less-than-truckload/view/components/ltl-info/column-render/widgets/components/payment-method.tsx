import { Form, Radio } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'

const Index: React.FC<{ id: string; index: number; dataIndex: string; logisticsCompany: string }> = props => {
	const logisticsCompany = Form.useWatch([props.id, props.index, 'logisticsCompany'])
	const required = useMemo(() => {
		return !(props.logisticsCompany === 'SF' || logisticsCompany === '2')
	}, [props.logisticsCompany, logisticsCompany])
	return (
		<Form.Item name={[props.index, props.dataIndex]} rules={[{ required, message: '请选择付款方式' }]}>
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
