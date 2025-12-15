import { DrawerProps } from '@/components/drawer'
import { TASK_TEMPLATE } from '@oms/views/sales-task/manage/create/components/task/widgets/task/config'
import { SALES_TASK_DETAIL_STATUS } from '@oms/views/sales-task/manage/view/components/task/config'

interface FCP extends DrawerProps {
	detail: Partial<Detail>
}

interface Detail {
	name: string
	taskNo: string
	saleYear: string
	timeRange: string[]
	productionCategoryId: number
	updateBy: string
	status: SALES_TASK_DETAIL_STATUS
	updateTime: string
	taskTemplateType: TASK_TEMPLATE
}

interface Records {
	month: Partial<Columns>[]
	quarter: Partial<Columns>[]
	year: Partial<Columns>[]
}

interface Columns {
	time: string
	base: number
	challenge: number
}

export type { FCP, Records, Columns }
