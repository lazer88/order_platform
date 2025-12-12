interface FCP {
	onSubmit: (submit: boolean) => void
}

interface Fail {
	open: boolean
	message: string
	company: string[]
}

interface Periodicity {
	id: number
	channelCode: string
	yearTask: number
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
}

interface Indicators {
	id: number
	channelCode: string
	taskSummaryMoney: number
	taskSummaryNum: number
	taskColdNum: number
}

export type { FCP, Fail, Periodicity, Indicators }
