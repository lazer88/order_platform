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

interface State {
	loading: boolean
	list: Columns[]
	total: number
	pagination: Pagination
	export: {
		loading: boolean
	}
	foldSize: Partial<{ width: number; height: number }>
}

interface ExportState {
	disabled: boolean
	timeStart: number
	timeEnd: number
}

interface Params extends Pagination { }

interface Columns {
	logisticsCode: string
	orderInfoId: number
	orderInfoLineStatus: number
	wareHouses: Partial<WareHousesProps>[]
}

interface WareHousesProps {
	erpSellableStockQuantity: number
	omsSellableStockQuantity: number
	stockQuantity: number
	warehouseCode: string
}

interface TableInfoHandlerProps {
	params: Params
	history: Partial<HistoryState>
	state: Partial<State>
}

export type { Locations, Pagination, State, ExportState, Columns, TableInfoHandlerProps, HistoryState }
