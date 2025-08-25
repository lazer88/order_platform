import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	formData: Partial<FormData>
	pagination?: Pagination
	params?: object
}

interface FormData {
	date: [string, string]
}

interface Pagination {
	page: number
	size: number
}

interface Columns {
	id: number
	status: number
	statusActionList: string[]
	processInstanceId: string
	orderDeliveryInfoCodeAndIdMap?: Record<string, number>
	taskName: string
	createdTime: number
	newErpCodes: string[]
	omsCodes: string[]
}

interface ProgressOptions {
	progressName: string
}

export type { Locations, HistoryState, Pagination, Columns, ProgressOptions }
