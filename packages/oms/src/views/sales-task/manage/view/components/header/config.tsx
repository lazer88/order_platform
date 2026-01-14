import { Typography } from '@shared/deps/antd'
import { Columns } from '../../../interface'
import dayjs from 'dayjs'

enum SALES_TASK_STATUS {
	NOT_ISSUED = 226,
	ISSUED = 227,
	ACCEPT = 228,
	END = 229
}

const SALES_TASK_STATUS_TYPE = {
	[SALES_TASK_STATUS.NOT_ISSUED]: '#f4b713',
	[SALES_TASK_STATUS.ISSUED]: '#5040a6',
	[SALES_TASK_STATUS.ACCEPT]: '#44b02d',
	[SALES_TASK_STATUS.END]: '#b1aeb9'
}

const info: Partial<{
	title: string
	key: string
	render?: (value: any, record: Partial<Columns>) => React.ReactNode
}>[] = [
	{
		title: '任务单号',
		key: 'code',
		render: value => (
			<Typography.Link strong style={{ fontSize: 16 }}>
				{value}
			</Typography.Link>
		)
	},
	{ title: '任务品类', key: 'productionCategoryName' },
	{ title: '销售年度', key: 'salesYear' },
	{
		title: '任务时间范围',
		render: (_, record) => {
			const { taskStartDate, taskEndDate } = record
			return `${dayjs(taskStartDate).format('YYYY-MM-DD')} ~ ${dayjs(taskEndDate).format('YYYY-MM-DD')}`
		}
	},
	{ title: '所属部门', key: 'deptName' }
]

export { SALES_TASK_STATUS, SALES_TASK_STATUS_TYPE, info }
