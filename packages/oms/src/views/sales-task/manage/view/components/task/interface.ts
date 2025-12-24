import { ColumnsType } from '@shared/deps/antd'
import { SALES_TASK_DETAIL_STATUS, TASK_TYPE } from './config'

interface State {
	loading: boolean
	view: Partial<View>
	base: Partial<Columns>[]
	records: Partial<Columns>[]
}

interface View extends Columns {
	open: boolean
	loading: boolean
	monthRecords: Partial<DetailColumns>[]
	quarterRecords: Partial<DetailColumns>[]
	yearRecords: Partial<DetailColumns>[]
	indicator: Partial<{ taskSummaryMoney: number; taskSummaryNum: number; taskColdNum: number }>[]
}

interface Columns {
	id: number
	taskId: number
	channelCode: string
	status: SALES_TASK_DETAIL_STATUS
	updatedByNickName: string
	updatedByUserName: string
	updatedTime: number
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

interface PeriodicityResult {
	type: TASK_TYPE
	monthTaskJan: number
	monthTaskFeb: number
	monthTaskMar: number
	monthTaskApr: number
	monthTaskMay: number
	monthTaskJun: number
	monthTaskJul: number
	monthTaskAug: number
	monthTaskSep: number
	monthTaskOct: number
	monthTaskNov: number
	monthTaskDec: number
	q1Task: number
	q2Task: number
	q3Task: number
	q4Task: number
	yearTask: number
}

export type { State, Columns, GetColumnsProps, DetailColumns, PeriodicityResult }
