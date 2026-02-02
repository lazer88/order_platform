import { Form, InputNumber, Select } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface';

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, dict, namePath, disabled } = props

	const form = Form.useFormInstance()
    console.log( dict?.map?.finance_forecast_quotation_declaration_type)
	const declarationType = Form.useWatch(namePath? [namePath, record.key, 'declarationType'] : [record.key, 'declarationType'])

	const options = location?.pathname?.includes('pre-apply') ? dict?.map?.finance_forecast_quotation_declaration_type ?? [] : dict?.map?.finance_price_application_declaration_type ?? []

	const required = useMemo(() => {

		form.validateFields([[record.key, 'resourceCategory']])

		return [
			{
				required: true,
				message: '请选择申报类型'
			},
		]
	}, [record.declarationType, declarationType])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.declarationType}
			style={{ maxWidth: 120, textAlign: 'start' }}
			rules={required}>
			<Select
				disabled={disabled}
				placeholder="请选择"
				options={options}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
