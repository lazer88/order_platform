import { Form, Input, InputNumber } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { Rule } from '@shared/deps/antd';
import { editRowProps } from '../interface';

const Index: React.FC<editRowProps> = props => {
	const { record, dataIndex, state, status, detail, sceneType, namePath } = props
	const similarCode = Form.useWatch(namePath ? [namePath, record.key, 'similarCode'] : [record.key, 'similarCode'])

	const required = useMemo(() => {
		return [
			{
				validator: async (rule: Rule, value: string) => {
					const reg = /[^a-z0-9A-Z]/g
					if (value && reg.test(value)) {
						return Promise.reject('请输入英文、数字')
					}
				}
			}
		]
	}, [record.similarCode, similarCode])


	return (
		<Form.Item
			name={[record.key, dataIndex]}
			initialValue={record.similarCode}
			rules={required}>
			<Input
				placeholder='请输入'
				maxLength={100}
			/>
		</Form.Item>
	)
}

export default React.memo(Index)
