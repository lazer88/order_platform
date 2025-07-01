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
	consultType: string
	categoryIdList: number[][]
}
interface Pagination {
	page: number
	size: number
}

interface Columns {
	consultType: any
	categoryNameList: string
	updatedBy: string
	updatedTime: number
	createdBy: string
	createdTime: number
	id?:number
}

export type { Locations, HistoryState, FormData, Pagination, Columns }
