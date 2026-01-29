import { Popover, Typography } from 'antd'
import { dict } from '../../config'
import { Columns, DetailColumns, GetColumnsProps } from './interface'
import { BaseType, ColumnsType } from '@shared/deps/antd'
import { toPrice } from '@/utils/common'
import dayjs from 'dayjs'

enum SALES_TASK_DETAIL_STATUS {
	WAIT_ACCEPT = 230,
	PENDING_EXECUTION = 231,
	EXECUTED = 232,
	END = 229
}

enum TASK_TYPE {
	BASE = 1,
	CHALLENGE = 2
}

const SALES_TASK_DETAIL_STATUS_COLOR = {
	[SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT]: 'warning',
	[SALES_TASK_DETAIL_STATUS.PENDING_EXECUTION]: 'warning',
	[SALES_TASK_DETAIL_STATUS.EXECUTED]: 'processing',
	[SALES_TASK_DETAIL_STATUS.END]: 'default'
}

const SALES_TASK_DETAIL_STATUS_TYPE: Record<SALES_TASK_DETAIL_STATUS, BaseType | undefined> = {
	[SALES_TASK_DETAIL_STATUS.WAIT_ACCEPT]: 'warning',
	[SALES_TASK_DETAIL_STATUS.PENDING_EXECUTION]: 'warning',
	[SALES_TASK_DETAIL_STATUS.EXECUTED]: void 0,
	[SALES_TASK_DETAIL_STATUS.END]: 'secondary'
}

const getColumns: GetColumnsProps<Partial<Columns>> = config => [
	{
		align: 'center',
		fixed: 'left',
		width: 70,
		title: '序号',
		render: (value, row, index) => {
			return index + 1
		}
	},
	{
		title: '操作',
		render: (_, record) => {
			const { actions: Actions } = config
			if (Actions) {
				return <Actions {...record} />
			}
		}
	},
	{
		fixed: 'left',
		title: '销售公司',
		dataIndex: 'channelCode',
		render: value => {
			return dict.sales_quota_sales_company?.[value]
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value: SALES_TASK_DETAIL_STATUS) => {
			return (
				<Typography.Link strong type={SALES_TASK_DETAIL_STATUS_TYPE[value]}>
					{dict.sales_quota_detail_status?.[value]}
				</Typography.Link>
			)
		}
	},
	{
		title: '更新人',
		ellipsis: {
			showTitle: false
		},
		render: (_, record) => {
			const { updatedByNickName, updatedByUserName } = record
			const content = `${updatedByNickName}(${updatedByUserName})`
			return (
				<Popover content={content} placement={'topLeft'}>
					{content}
				</Popover>
			)
		}
	},
	{
		title: '更新时间',
		dataIndex: 'updatedTime',
		render: value => {
			return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	}
]

const PERIODICITY_COLUMNS: ColumnsType<Partial<DetailColumns>> = [
	{
		title: '时间',
		dataIndex: 'time'
	},
	{
		title: '基准任务',
		dataIndex: 'base',
		render: value => toPrice(value)
	},
	{
		title: '挑战任务',
		dataIndex: 'challenge',
		render: value => toPrice(value)
	}
]

const INDICATORS_COLUMNS: ColumnsType<
	Partial<{ taskSummaryMoney: number; taskSummaryNum: number; taskColdNum: number }>
> = [
	{
		title: '任务金额（万元）',
		dataIndex: 'taskSummaryMoney',
		render: value => toPrice(value)
	},
	{
		title: '任务数量（台）',
		dataIndex: 'taskSummaryNum'
	},
	{
		title: '任务冷量（RT）',
		dataIndex: 'taskColdNum'
	}
]

export {
	getColumns,
	SALES_TASK_DETAIL_STATUS,
	TASK_TYPE,
	SALES_TASK_DETAIL_STATUS_COLOR,
	SALES_TASK_DETAIL_STATUS_TYPE,
	PERIODICITY_COLUMNS,
	INDICATORS_COLUMNS
}
