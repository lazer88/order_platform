import React from 'react';
import { Form, InputNumber, Select, Space } from 'antd'

const Index = () => {
	return (
		<Space.Compact>
			<Form.Item
				label=""
				name="rule"
				style={{ width: '100px', fontSize: '14px', marginRight: 8 }}
			>
				<Select
					options={[
						{
							label: '>',
							value: 1
						},
						{
							label: '=',
							value: 2
						},
						{ label: '<', value: 3 }
					]}
					placeholder="选择规则"
				></Select>
			</Form.Item>
			<Form.Item
				label=""
				name="num"
				style={{ width: 'calc(100% - 108px)', fontSize: '14px' }}
			>
				<InputNumber
					max={99999}
					min={0}
					precision={0}
					placeholder="请输入数量"
				/>
			</Form.Item>
		</Space.Compact>
	)
}
export default Index
