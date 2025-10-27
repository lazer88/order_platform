import { ColumnsMerge } from './interface'
import { formatFileSize } from '../file-center/util'
import { Typography, BaseType, Popover } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'

enum STATUS {
	PROCESSING = 1,
	FINISH = 2,
	FAIL = 3,
	OUT_DATE = 4
}

const STATUS_MAP: Record<STATUS, Partial<{ text: string; type: BaseType }>> = {
	[STATUS.PROCESSING]: {
		text: '处理中',
		type: 'secondary'
	},
	[STATUS.FINISH]: {
		text: '已导出'
	},
	[STATUS.FAIL]: {
		text: '导出失败',
		type: 'danger'
	},
	[STATUS.OUT_DATE]: {
		text: '已过期',
		type: 'warning'
	}
}

const columnsMerge: ColumnsMerge = config => [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, __, index) => {
			return index + 1
		}
	},
	{
		width: 120,
		title: '操作',
		render: (_, record) => {
			const { actions: Actions = () => <></> } = config
			return <Actions {...record} />
		}
	},
	{
		title: '文件名',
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
		width: 180,
		title: '申请时间',
		dataIndex: 'handleTime',
		defaultSortOrder: 'descend',
		sorter: (a, b) => {
			const aTime = dayjs(a.createdTime).valueOf()
			const bTime = dayjs(b.createdTime).valueOf()
			return aTime - bTime
		},
		render: value => {
			return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
		}
	},
	{
		title: '文件大小',
		dataIndex: 'size',
		render: value => {
			return formatFileSize(value || 0)
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: value => {
			const { text, type } = STATUS_MAP[value as STATUS] ?? {}
			return (
				<Typography.Link type={type} strong>
					{text}
				</Typography.Link>
			)
		}
	}
]

export { STATUS, columnsMerge }
