import { Indicators, Periodicity } from '../create/components/task/widgets/detail/interface'
import { TASK_TEMPLATE_TYPE } from '../view/config'

interface Result {
	name: string
	deptName: string
	salesYear: number
	productionCategoryId: number
	taskStartDate: number
	taskEndDate: number
	selectedChannelVOList: Partial<Channel>[]
	taskTemplateType: TASK_TEMPLATE_TYPE
	multiIndicatorTaskVOList: Partial<Indicators>[]
	periodTaskBaseVOList: Partial<Periodicity>[]
	periodTaskChallengeVOList: Partial<Periodicity>[]
}

interface Channel {
	channelCode: string
}

export type { Result }
