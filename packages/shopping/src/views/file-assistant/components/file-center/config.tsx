import { Columns, ColumnsMergeProps } from './interface'
import { Popover } from 'antd'
import { formatFileSize } from './util'

import dayjs from 'dayjs'
const columns: ColumnsMergeProps<Partial<Columns>> = config => [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		width: 150,
		title: '操作',
		render: (_, record) => {
			if (config.actions) {
				const View = config.actions
				return <View {...record} />
			}
		}
	},
	{
		title: '文件名称',
		dataIndex: 'name',
		ellipsis: {
			showTitle: false
		},
		render: value => {
			return (
				<Popover content={value} placement="topLeft">
					{value}
				</Popover>
			)
		}
	},
	{
		width: 120,
		title: '文件大小',
		dataIndex: 'size',
		render: value => {
			return formatFileSize(value)
		}
	},
	{
		width: 180,
		title: '上传时间',
		dataIndex: 'createdTime',
		defaultSortOrder: 'descend',
		sorter: (a, b) => {
			const aTime = dayjs(a.createdTime).valueOf()
			const bTime = dayjs(b.createdTime).valueOf()
			return aTime - bTime
		},
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
		}
	}
]

export { columns }
