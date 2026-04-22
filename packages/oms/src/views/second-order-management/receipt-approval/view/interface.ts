import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
	listType: string
	formData: {
		[key: string]: any
	}
}

interface FCP {
	onAsyncInit: () => void
	listType?: string
	editableFieldTags?: string[]
}

interface State {
	loading: boolean
	view: boolean
	values: Record<string, any>
}

export type { Locations, FCP, State }
