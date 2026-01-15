import { Form, Radio, Switch } from 'antd'
import { Column } from '../../../interface'
import { CurrentColumnsType } from './interface'
import Resize from './components/resize'
import Children from './components/children'

const columns: CurrentColumnsType<Partial<Column>> = [
	{
		align: 'center',
		width: 70,
		title: '排序',
		dataIndex: 'sort'
	},
	{
		align: 'center',
		width: 70,
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		title: '字段名称',
		dataIndex: 'title'
	},
	{
		width: 90,
		title: '是否隐藏',
		render: (_, record, index) => {
			const { required } = record
			return (
				<Form.Item name={[index, 'hidden']} valuePropName="checked">
					<Switch
						disabled={required}
						checkedChildren="是"
						unCheckedChildren="否"
						style={{ flexGrow: 'initial' }}
					/>
				</Form.Item>
			)
		}
	},
	{
		title: '文本排版方向',
		render: (_, record, index) => {
			return (
				<Form.Item name={[index, 'align']}>
					<Radio.Group>
						<Radio value="left">左</Radio>
						<Radio value="center">中</Radio>
						<Radio value="right">右</Radio>
					</Radio.Group>
				</Form.Item>
			)
		}
	},
	{
		title: '宽度',
		render: (_, record, index) => {
			const { defaultWidth } = record
			if ('children' in record && (record.children as any[]).length) {
				return (
					<Form.Item name={[index, 'width']}>
						<Resize defaultWidth={defaultWidth} hasSubLevel />
					</Form.Item>
				)
			}
			return (
				<Form.Item name={[index, 'width']}>
					<Resize defaultWidth={defaultWidth} />
				</Form.Item>
			)
		}
	},
	{
		width: 70,
		title: '子列',
		dataIndex: 'children',
		render: (value, record, index) => {
			return <Children index={index} value={value} />
		}
	}
]

export { columns }
