import { Columns } from './commodity-table/interface'

interface State {
	loading: boolean
	records: Partial<Columns>[]
	total: number
	pagination: Partial<{ page: number; size: number }>
}

export type { State, Columns }
