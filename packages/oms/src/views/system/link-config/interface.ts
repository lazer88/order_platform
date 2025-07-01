import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	formData: object
	pagination: { page: number; size: number }
	params: object
}

export type { Locations }
