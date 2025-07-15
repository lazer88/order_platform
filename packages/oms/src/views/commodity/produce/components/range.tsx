import { Form, InputNumber, Select, Space } from '@shared/deps/antd'
const Index = () => {
	return (
		<Space.Compact>
			<Form.Item label="" name="deliveryPeriodRule">
				<Select
					options={[
						{
							label: '>',
							value: 1
						},
						{
							label: '>=',
							value: 2
						},
						{ label: '=', value: 3 },
						{ label: '<=', value: 4 },
						{ label: '<', value: 5 }
					]}
					placeholder="选择规则"
					style={{ width: '38%', fontSize: '14px', marginRight: 8 }}
				></Select>
			</Form.Item>
			<Form.Item label="" name="deliveryPeriod">
				<InputNumber
					max={9999}
					min={0}
					style={{ width: 'calc(62% - 8px)', fontSize: '14px' }}
					precision={0}
					placeholder="输入天数"
					addonAfter="天"
				/>
			</Form.Item>
		</Space.Compact>
	)
}
export default Index
