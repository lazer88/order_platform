import { TASK_TYPE } from '@oms/views/sales-task/manage/view/components/task/config'
import { FCP as AcceptProps } from '../accept/interface'
import { FCP as CommodityProps } from '../commodity/interface'

interface State {
	view: Partial<{
		open: boolean
		loading: boolean
		info: AcceptProps['info']
	}>
	commodity: Partial<{
		open: boolean
		loading: boolean
		info: CommodityProps['info']
	}>
	accept: Partial<{
		open: boolean
		loading: boolean
		submit: boolean
		info: AcceptProps['info']
	}>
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

export type { State, PeriodicityResult }
