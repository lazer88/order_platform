import { WidgetProps } from '@/components/form-render'
import { StoreState } from '@/store'
import { Cascader, Form, Input, Space } from '@shared/deps/antd'
import React from '@shared/deps/react'
import { useSelector } from 'react-redux'

interface FCP extends Omit<WidgetProps, 'value'> {
	value?: {
		code?: number[]
		details?: string
	}
}

const Index: React.FC<FCP> = props => {
	const { id, schema } = props
	const { title, rules } = schema
	const [rulesFirst] = rules ?? []
	const { required } = rulesFirst ?? {}
	const { options } = useSelector((store: StoreState) => store.counter.administrativeCode) ?? {}
	return (
		<Space direction="vertical" size={0}>
			<Form.Item name={[id, 'code']} rules={[{ required, message: `请选择${title}省市区` }]}>
				<Cascader options={options} placeholder={`请选择${title}省市区`} allowClear />
			</Form.Item>
			<Form.Item
				name={[id, 'details']}
				rules={[{ required, message: `请输入${title.replaceAll('地址', '详细地址')}` }]}
				style={{ maxHeight: 38, marginBottom: 0 }}
			>
				<Input placeholder={`请输入${title.replaceAll('地址', '详细地址')}`} maxLength={200} />
			</Form.Item>
		</Space>
	)
}

export default Index
