import { Form, Select } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { editRowProps } from '../interface';
import { dict } from '@/views/approval/finance-price-application/view/const';

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType } = props
	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.resourceCategory}
			style={{ maxWidth: 120, textAlign: 'start' }}
		>
			<Select
				placeholder="请选择"
				options={dict?.map?.finance_price_application_resource_category ?? []}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
