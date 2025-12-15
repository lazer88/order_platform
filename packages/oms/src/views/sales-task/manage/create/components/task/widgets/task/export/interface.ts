import { TASK_TEMPLATE } from '../config'

interface FCP {
	open: boolean
	type: TASK_TEMPLATE
	category: number
	onCancel: () => void
	onOk: (params: any) => void
}

interface State {
	current: number
	submit: boolean
	result: Partial<{
		file: string
		tootal: number
		success: number
		fail: number
	}>
}

interface CRef {
	submit: () => Promise<State['result']>
}

interface CFCP {
	type: TASK_TEMPLATE
	result: State['result']
	onSubmit: (submit: boolean) => void
}

export type { FCP, State, CRef, CFCP }
