import { TASK_TEMPLATE_TYPE } from '../config'
import { Indicators, Periodicity } from '../interface'

interface FCP {
	open: boolean
	templateType: TASK_TEMPLATE_TYPE
	selectedChannelCodes: string
	category: number
	onCancel: () => void
	onOk: (params: any) => void
}

interface State {
	current: number
	submit: boolean
	result: Partial<{
		file: File
		failKey: string
		failNum: number
		successDataKey: string
		successNum: number
		totalNum: number
		basePeriodTaskList: Partial<Periodicity>[]
		challengePeriodTaskList: Partial<Periodicity>[]
		multiIndicatorTaskList: Partial<Indicators>[]
	}>
}

interface CRef {
	reset: (fields?: string[]) => void
	submit: () => Promise<State['result']>
}

interface CFCP {
	category: number
	result: State['result']
	templateType: TASK_TEMPLATE_TYPE
	selectedChannelCodes: string
	onSubmit: (submit: boolean) => void
}

export type { FCP, State, CRef, CFCP }
