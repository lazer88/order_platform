import { Columns } from '../interface'

interface State {
	loading: boolean
	records: Partial<Columns>[]
	total: number
	pagination: Partial<{ page: number; size: number }>
	open: boolean
}

export type { State }
