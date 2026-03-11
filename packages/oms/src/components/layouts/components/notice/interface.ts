interface State {
	open: boolean
	active: number
	records: Partial<Columns>[]
}

interface Columns {
	id: number
	title: string
	content: string
}

export type { State, Columns }
