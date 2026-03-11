interface State {
	loading: boolean
	records: Partial<Columns>[]
	total: number
	pagination: Partial<{ page: number; size: number }>
	disabled: Record<number, boolean> & Partial<{ all: boolean }>
}

interface Columns {
	id: number
	messageTitle: string
	messageContent: string
	isUnread: 0 | 1
	createdTime: number
	url: string
	paramValue: string
}

export type { State, Columns }
