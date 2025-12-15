import { Location as RouterLocation } from 'react-router-dom'
import { STEP } from './config'
import { TASK_TEMPLATE, TASK_TYPE } from './components/task/widgets/task/config'
import { Indicators, Periodicity } from './components/task/widgets/task/interface'

interface Location extends RouterLocation {
	state: Partial<History> | null
}

interface History {
	id: number
	current: number
	formData: Partial<{
		[STEP.BASE]: Partial<Base>
		[STEP.TASK]: Partial<Task>
	}>
}

interface State {
	current: number
	actions: Partial<{
		cancel: boolean
		next: boolean
		save: boolean
		release: boolean
	}>
}

interface Base {
	orgId: number
	salesYear: string
	name: string
	productionCategoryId: number
	taskTemplateType: TASK_TEMPLATE
	timeRange: string[]
	company: string[]
}

interface Task extends Base {
	task: Partial<{
		[TASK_TYPE.BASE]: Partial<Periodicity>[]
		[TASK_TYPE.CHALLENGE]: Partial<Indicators>[]
	}>
}

interface CRef {
	setValues: (values: object) => void
	submit: () => Promise<void>
}

interface CFCP {
	// onSubmit: (submit: boolean) => void
}

export type { Location, State, CRef, CFCP }
