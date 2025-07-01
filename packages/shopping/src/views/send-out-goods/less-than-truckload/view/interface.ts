import { Location } from 'react-router-dom'
import { VIEW_STATUS } from './config'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
	status: VIEW_STATUS
	formData: {
		[key: string]: any
	}
}

interface FCP {
	onAsyncInit: () => void
}

interface State {
	loading: boolean
	view: boolean
	values: Record<string, any>
}

export type { Locations, FCP, State }
