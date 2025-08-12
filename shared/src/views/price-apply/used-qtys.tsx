import { Form, InputNumber, Select, Space } from '@shared/deps/antd'

const Index = () => {
	return (
		<Space.Compact>
			<Form.Item label="" name="rule">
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
					style={{ width: '38%', minWidth: '60px', fontSize: '14px', marginRight: 8 }}
				></Select>
			</Form.Item>
			<Form.Item label="" name="num">
				<InputNumber
					max={99999}
					min={0}
					style={{ width: 'calc(62% - 8px)', fontSize: '14px' }}
					precision={0}
					placeholder="请输入数量"
				/>
			</Form.Item>
		</Space.Compact>
	)
}
export default Index
