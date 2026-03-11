import { Form, Rule, Select } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface';
import { dict } from '@/views/approval/finance-price-application/view/const';

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath, disabled } = props

	const declarationType = Form.useWatch(namePath ? [namePath, record.key, 'declarationType'] : [record.key, 'declarationType'])

	const options = location?.pathname?.includes('pre-apply') ? dict?.map?.finance_forecast_quotation_resource_category ?? [] : dict?.map?.finance_price_application_resource_category ?? []
	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.resourceCategory}
			style={{ maxWidth: 120, textAlign: 'start' }}
			rules={[{
				validator: async (rule: Rule, value: string) => {
					if (Number(declarationType) === 4 && !value) {
						return Promise.reject('请选择资源品类')
					}
				}
			}]}
		>
			<Select
				disabled={disabled}
				placeholder="请选择"
				options={options}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
