interface HistoryState {
	formData?: object
	pagination?: { page: number; size: number }
	params?: { page: number; size: number }
}

interface Columns {
	id?: number
	name?: string
	productLine?: number
	type?: number
	actionList?: string[]
	itemValueList?: string[]
}

export type { HistoryState, Columns }
