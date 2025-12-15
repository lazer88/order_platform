import { Typography } from '@shared/deps/antd'

enum SALES_TASK_STATUS {
	NOT_ISSUED = 1,
	ISSUED = 2,
	ACCEPT = 3,
	END = 4
}

const SALES_TASK_STATUS_COLOR = {
	[SALES_TASK_STATUS.NOT_ISSUED]: 'warning',
	[SALES_TASK_STATUS.ISSUED]: 'processing',
	[SALES_TASK_STATUS.ACCEPT]: 'success',
	[SALES_TASK_STATUS.END]: 'default'
}

const info: Partial<{ title: string; key: string; render?: (value: any) => React.ReactNode }>[] = [
	{
		title: '任务单号',
		key: 'taskNo',
		render: value => <Typography.Link style={{ fontSize: 16 }}>{value}</Typography.Link>
	},
	{ title: '任务品类', key: 'productionCategoryId' },
	{ title: '销售年度', key: 'saleYear' },
	{
		title: '任务时间范围',
		key: 'timeRange',
		render: (value: string[] = []) => {
			const [start = '', end = ''] = value ?? []
			return `${start} ~ ${end}`
		}
	},
	{ title: '所属部门', key: 'orgId' }
]

export { SALES_TASK_STATUS, SALES_TASK_STATUS_COLOR, info }
