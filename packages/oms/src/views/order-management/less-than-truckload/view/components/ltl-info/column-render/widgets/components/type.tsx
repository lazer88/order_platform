import React from 'react'
import { Form, Select } from 'antd'
import { map } from '../../../../../config'

const Index: React.FC<{ index: number; dataIndex: string; logisticsCompany: string }> = props => {
	return (
		<Form.Item name={[props.index, props.dataIndex]} rules={[{ required: true, message: '请选择类型' }]}>
			<Select
				placeholder={'请选择类型'}
				disabled={props.logisticsCompany === 'SF'}
				options={map.order_delivery_less_than_carload_type}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
