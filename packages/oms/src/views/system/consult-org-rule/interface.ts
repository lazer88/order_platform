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
	categoryIdList: number[][]
}
interface Pagination {
	page: number
	size: number
}

interface Columns {
	id?:number
	categoryNameList: string
	updatedBy: string
	updatedTime: number
	createdByName: string
	createdTime: number
}

export type { Locations, HistoryState, FormData, Pagination, Columns }
