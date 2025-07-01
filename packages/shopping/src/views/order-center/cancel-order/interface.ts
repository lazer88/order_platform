interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	formData: object
	pagination: Pagination
	params: Params
}

interface Pagination {
	page: number
	size: number
}

type FormData = {
	statusList: number[]
	orderInfoCodeLike: string
	applyCodeLike: string
	createdName: string
	createdTime: number[]
}

interface State {
	loading: boolean
	list: Columns[]
	total: number
	formData: Partial<FormData>
	pagination: Pagination
}

interface ExportState {
	disabled: boolean
	timeStart: number
	timeEnd: number
}

interface Params extends Pagination { }

interface Columns {
	orderInfoId: number
	taskName?: string
	processInstanceId?: string
	id: number
	statusActionList?: string[]
	applyCode?: string
	createdByName?: string
	createdTime?: number
	customerName?: string
	orderInfoCode?: string
	status?: number
}

interface TableInfoHandlerProps {
	params: Params
	history: Partial<HistoryState>
	state: Partial<State>
}

export type { Locations, Pagination, State, ExportState, Columns, TableInfoHandlerProps, FormData }
