import { Location } from 'react-router-dom'
interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	formData: Partial<FormData>
	pagination: Pagination
	params: object
}
interface FormData {
	provinceName: string
	createdTime: [string, string]
}
interface Pagination {
	page: number
	size: number
}

interface Columns {
	createdTime: any
	provinceName: string
	cityName: string
	countyName: string
	townName: string
	address: string
}

export type { Locations, HistoryState, FormData, Pagination, Columns }
