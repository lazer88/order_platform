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
	createTime: [string, string]
}

interface TableContextProps {
	onUpdate: () => void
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
	newErpCodes: string[]
}

interface ProgressOptions {
	progressName: string
}

interface State {
	foldSize: Partial<{
		width: number
		height: number
	}>
	loading: boolean
	data: Partial<Columns>[]
	total: number
	pagination: Pagination
}

export type { Locations, HistoryState, TableContextProps, Pagination, Columns, ProgressOptions, State }
