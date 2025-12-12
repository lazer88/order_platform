import { Typography } from 'antd'
import { dict } from '../../config'
import { Columns, DetailColumns, GetColumnsProps } from './interface'
import { BaseType, ColumnsType } from '@shared/deps/antd'

enum SALES_TASK_DETAIL_STATUS {
	WAIT_ACCEPT = 1,
	PENDING_EXECUTION = 2,
	EXECUTED = 3,
	END = 4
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
			return dict.sales_task_channel?.[value]
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value: SALES_TASK_DETAIL_STATUS) => {
			return (
				<Typography.Link strong type={SALES_TASK_DETAIL_STATUS_TYPE[value]}>
					{dict.sales_task_detail_status?.[value]}
				</Typography.Link>
			)
		}
	},
	{
		title: '更新人',
		dataIndex: 'updateBy'
	},
	{
		title: '更新时间',
		dataIndex: 'updateTime'
	}
]

const detailColumns: ColumnsType<Partial<DetailColumns>> = [
	{
		title: '时间',
		dataIndex: 'time'
	},
	{
		title: '基准任务',
		dataIndex: 'base'
	},
	{
		title: '挑战任务',
		dataIndex: 'challenge'
	}
]

export { getColumns, SALES_TASK_DETAIL_STATUS, SALES_TASK_DETAIL_STATUS_COLOR, detailColumns }
