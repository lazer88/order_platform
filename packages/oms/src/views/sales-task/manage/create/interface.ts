import { Location as RouterLocation } from 'react-router-dom'
import { STEP } from './config'
import { TASK_TEMPLATE_TYPE, TASK_TYPE } from './components/task/widgets/detail/config'
import { Indicators, Periodicity } from './components/task/widgets/detail/interface'

interface Location extends RouterLocation {
	state: Partial<History> | null
}

interface History {
	id: number
	current: STEP
	formData: Partial<{
		[STEP.BASE]: Partial<Base>
		[STEP.TASK]: Partial<Task>
	}>
}

interface State {
	current: STEP
	actions: Partial<{
		cancel: boolean
		next: boolean
		save: boolean
		release: boolean
	}>
	fail: Partial<{
		open: boolean
		message: string
		channel: Partial<{ channelCode: string; channelName: string }>[]
		eliminate: () => void
	}>
}

interface Base {
	orgId: number
	salesYear: string
	name: string
	productionCategoryId: number
	timeRange: string[]
	selectedChannelCodeList: string[]
}

interface Task extends Base {
	detail: Partial<{
		[TASK_TYPE.BASE]: Partial<Periodicity>[]
		[TASK_TYPE.CHALLENGE]: Partial<Periodicity>[]
		[TASK_TYPE.INDICATORS]: Partial<Indicators>[]
	}>
}

interface CRef {
	setValues: (values: object) => void
	submit: () => Promise<void>
}

interface CFCP {
	fail: State['fail']
	onNext: () => void
	onFail: (fail: State['fail']) => void
}

export type { Location, State, CRef, CFCP }
