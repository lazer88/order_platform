import { Popover, Progress, Tag } from '@shared/deps/antd'
import { ColumnsMergeProps } from '../interface'
import { Columns, STATUS } from './upload-manager'
import { formatFileSize } from '../util'
import _ from 'lodash'

const STATUS_NAME = {
	[STATUS.WAIT]: '等待上传',
	[STATUS.UPLOAD]: '上传中',
	[STATUS.PAUSE]: '暂停',
	[STATUS.FAIL]: '上传失败',
	[STATUS.DONE]: '上传完成'
}

const STATUS_TAG: Record<STATUS, string> = {
	[STATUS.WAIT]: 'default',
	[STATUS.UPLOAD]: 'processing',
	[STATUS.PAUSE]: 'warning',
	[STATUS.FAIL]: 'error',
	[STATUS.DONE]: 'success'
}

const columns: ColumnsMergeProps<Partial<Columns>> = config => [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		width: 140,
		title: '操作',
		render: (value, record) => {
			if (config.actions) {
				const Actions = config.actions
				return <Actions {...record} />
			}
		}
	},
	{
		title: '进度',
		dataIndex: 'progress',
		render: value => {
			return <Progress size="small" percent={value} status="active" />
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
		title: '文件大小',
		dataIndex: 'size',
		render: value => {
			return formatFileSize(value)
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value: STATUS) => {
			return <Tag color={STATUS_TAG[value]}>{STATUS_NAME[value]}</Tag>
		}
	}
]

// 获取视窗边界（考虑16px边距）
const bounds = {
	minX: 16,
	minY: 16,
	maxX: window.innerWidth - 16,
	maxY: window.innerHeight - 16
}

export { STATUS, columns, bounds }
