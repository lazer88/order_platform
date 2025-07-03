import { ColumnsType } from '@shared/deps/antd'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	formData: object
	pagination: Pagination
	params: object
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
	scheduledQuantityInfo: {
		open: boolean
		data: Columns[] | null
	}
}

interface Columns {
	ownerName: string
	financeWarehouseCode: string
	commodityModel: string
	totalScheduledQuantity: number
	index: number
}

type ColumnHandler = (config: { onOpenScheduledQuantityInfo: (col: Columns) => void }) => ColumnsType<Columns>

interface GetTableDataParams {
	params: object
	data: object
	history: object
}

export type { Locations, Pagination, State, Columns, ColumnHandler, GetTableDataParams }
