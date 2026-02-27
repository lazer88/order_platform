interface State {
	loading: boolean
	records: Partial<Columns>[]
	total: number
	pagination: Partial<{ page: number; size: number }>
	disabled: boolean
}

interface CountColumns {
	type: number
	unreadCount: number
}

interface Columns {
	id: number
	title: string
	brief: string
	releaseTime: string
	isUnread: 0 | 1
	status: number
}

export type { State, CountColumns, Columns }
