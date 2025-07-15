import { Form, Select } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { map } from '../../../../../config'

const Index: React.FC<{ index: number; dataIndex: string; logisticsCompany: string }> = props => {
	return (
		<Form.Item name={[props.index, props.dataIndex]} rules={[{ required: true, message: '请选择物流公司' }]}>
			<Select
				placeholder={'请选择物流公司'}
				disabled={props.logisticsCompany === 'SF'}
				options={map.order_logistics_company}
				allowClear
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
