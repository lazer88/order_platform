import { ColumnsType } from '@shared/deps/antd'
import { Form, InputNumber, Radio, Space, Switch } from '@shared/deps/antd'
import ConfigModalItem from '../config-modal-item'
import { DragHandle } from '../sort-row'
import Template from '@/components/template'
import { TableConfigColumns } from '../../interface'
import RestoreDefaultWidth from '../restore-default-width'

const alignOptions = [
	{
		label: '靠左',
		value: 'left'
	},
	{
		label: '居中',
		value: 'center'
	},
	{
		label: '靠右',
		value: 'right'
	}
]

const columns: ColumnsType<Partial<TableConfigColumns>> = [
	{
		width: 70,
		align: 'center',
		title: '排序',
		render: (value, record, index) => {
			return <DragHandle />
		}
	},
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (value, record, index) => index + 1
	},
	{
		title: '列名',
		dataIndex: 'title'
	},
	{
		width: 100,
		title: '是否显示',
		dataIndex: 'show',
		render: (value, record, index) => {
			return (
				<Form.Item name={[index, 'show']} valuePropName="checked">
					<Switch disabled={record.required} checkedChildren="显示" unCheckedChildren="隐藏" />
				</Form.Item>
			)
		}
	},
	{
		width: 240,
		title: '文本排版方向',
		dataIndex: 'align',
		render: (value, record, index) => {
			return (
				<Form.Item name={[index, 'align']}>
					<Radio.Group options={alignOptions} />
				</Form.Item>
			)
		}
	},
	{
		title: '宽度',
		dataIndex: 'width',
		render: (value, record, index) => {
			return (
				<Template open={!record.items?.length} fillers={'--'}>
					<Space>
						<Form.Item name={[index, 'width']}>
							<InputNumber placeholder="请输入数字" min={70} max={1000} />
						</Form.Item>
						<Form.Item name={[index, 'width']}>
							<RestoreDefaultWidth originalWidth={record.originalWidth} />
						</Form.Item>
					</Space>
				</Template>
			)
		}
	},
	{
		width: 70,
		title: '子级',
		dataIndex: 'items',
		render: (value, record, index) => {
			return (
				<Template open={!!value?.length} fillers={'--'}>
					<Form.Item name={[index, 'items']}>
						<ConfigModalItem title={record.title} />
					</Form.Item>
				</Template>
			)
		}
	}
]

export { columns }
