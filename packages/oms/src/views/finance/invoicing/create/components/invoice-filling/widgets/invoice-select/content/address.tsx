import { WidgetProps } from '@/components/form-render'
import { StoreState } from '@/store'
import { Cascader, Form, Input, Space } from '@shared/deps/antd'
import React, { useMemo } from '@shared/deps/react'
import { useSelector } from 'react-redux'

interface FCP extends Omit<WidgetProps, 'value'> {
	value?: {
		code?: number[]
		details?: string
	}
}

const Index: React.FC<FCP> = props => {
	const { id } = props
	const type = Form.useWatch('type')
	const required = useMemo(() => [1, 2].includes(type), [type])
	const { options } = useSelector((store: StoreState) => store.counter.administrativeCode) ?? {}
	return (
		<Space direction="vertical" size={0}>
			<Form.Item name={[id, 'code']} rules={[{ required, message: '请选择省市区' }]}>
				<Cascader options={options} placeholder={'请选择省市区'} allowClear />
			</Form.Item>
			<Form.Item
				name={[id, 'details']}
				rules={[{ required, message: '请输入详细地址' }]}
				style={{ maxHeight: 38, marginBottom: 0 }}
			>
				<Input placeholder={'请输入详细地址'} maxLength={200} />
			</Form.Item>
		</Space>
	)
}

export default React.memo(Index)
