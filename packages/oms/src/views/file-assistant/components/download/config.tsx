import { Popover, Progress, Tag } from 'antd'
import { ColumnsMerge } from './interface'
import { formatFileSize } from '../upload/util'
import { STATUS } from './download-manager/config'
import dayjs from 'dayjs'

const STATUS_NAME = {
	[STATUS.WAIT]: '等待上传',
	[STATUS.DOWNLOAD]: '下载中',
	[STATUS.PAUSE]: '暂停',
	[STATUS.FAIL]: '上传失败',
	[STATUS.DONE]: '上传完成'
}

const STATUS_TAG: Record<STATUS, string> = {
	[STATUS.WAIT]: 'default',
	[STATUS.DOWNLOAD]: 'processing',
	[STATUS.PAUSE]: 'warning',
	[STATUS.FAIL]: 'error',
	[STATUS.DONE]: 'success'
}

enum ACTION {
	PAUSE = '暂停',
	RESUME = '继续下载',
	CANCEL = '取消'
}

const ACTION_KEY = {
	[ACTION.PAUSE]: 'getPauseDownloadById',
	[ACTION.RESUME]: 'getResumeDownloadById',
	[ACTION.CANCEL]: 'getRemoveRecordById'
} as const

const columnsMerge: ColumnsMerge = options => [
	{
		align: 'center',
		width: 70,
		title: '序号',
		render: (_, record, index) => index + 1
	},
	{
		width: 150,
		title: '操作',
		render: (_, record) => {
			const { actions: Actions } = options
			if (Actions) {
				return <Actions {...record} />
			}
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
				<Popover content={value} placement={'topLeft'}>
					{value}
				</Popover>
			)
		}
	},
	{
		width: 130,
		title: '文件大小',
		dataIndex: 'size',
		render: value => {
			return formatFileSize(value)
		}
	},
	{
		width: 180,
		title: '下载进度',
		dataIndex: 'progress',
		render: value => {
			return <Progress percent={value} />
		}
	},
	{
		width: 80,
		title: '状态',
		dataIndex: 'status',
		render: (value: STATUS) => {
			return <Tag color={STATUS_TAG[value]}>{STATUS_NAME[value]}</Tag>
		}
	},
	{
		width: 180,
		title: '下载时间',
		dataIndex: 'createdTime',
		defaultSortOrder: 'descend',
		sorter: (a, b) => {
			const aTime = dayjs(a.createdTime).valueOf()
			const bTime = dayjs(b.createdTime).valueOf()
			return aTime - bTime
		},
		render: value => {
			return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
		}
	}
]

export { columnsMerge, ACTION, ACTION_KEY }
