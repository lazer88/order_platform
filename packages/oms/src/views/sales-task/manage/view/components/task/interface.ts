import { ColumnsType } from '@shared/deps/antd'
import { SALES_TASK_DETAIL_STATUS } from './config'
import { TASK_TEMPLATE } from '../../../create/components/task/widgets/task/config'

interface FCP {
	name: string
	taskNo: string
	productionCategoryId: number
	taskTemplateType: TASK_TEMPLATE
	saleYear: string
	timeRange: string[]
	records: Partial<Columns>[]
}

interface State {
	view: Partial<View>
	records: Partial<Columns>[]
}

interface View extends Columns {
	open: boolean
	monthRecords: Partial<DetailColumns>[]
	quarterRecords: Partial<DetailColumns>[]
	yearRecords: Partial<DetailColumns>[]
}

interface Columns {
	id: number
	channelCode: string
	status: SALES_TASK_DETAIL_STATUS
	updateBy: string
	updateTime: string
	yearTask: number
}

interface ColumnsConfigPorps<T> {
	actions: React.FC<T>
}

type GetColumnsProps<T> = (config: Partial<ColumnsConfigPorps<T>>) => ColumnsType<T>

interface DetailColumns {
	time: string
	base: number
	challenge: number
}

export type { FCP, State, Columns, GetColumnsProps, DetailColumns }
