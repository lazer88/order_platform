import { SALES_TASK_STATUS } from './config'

interface FCP {
	name: string
	taskNo: string
	status: SALES_TASK_STATUS
	productionCategoryId: number
	saleYear: string
	timeRange: string[]
	orgId: number
}

export type { FCP }
