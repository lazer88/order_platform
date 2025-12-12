import { FCP as HFCP } from './components/header/interface'
import { Columns } from './components/task/interface'

interface State {
	loading: boolean
	info: Partial<HFCP>
	records: Partial<Columns>[]
}

export type { State }
