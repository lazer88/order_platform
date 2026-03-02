interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	formData: object
	pagination: Pagination
	params: Params
}

interface Pagination {
	page?: number
	size?: number
}

interface IOptions {
	label: string
	value: string
}

interface ICustomerValue { 
	channel: IOptions[],
	customer: IOptions[]
}

interface State {
	loading: boolean
	// list: Columns[]
	list: any
	total: number
	pagination: Pagination
	export: {
		loading: boolean
	}
	fold: boolean
}

interface PageState {
	loading: boolean
	// list: Columns[]
	total: number
	pagination: Pagination
	export: {
		loading: boolean
	}
}

interface ExportState {
	disabled: boolean
	timeStart: number
	timeEnd: number
}

interface Params extends Pagination {
	ofbp?: string
	odate?: string
	odats?: string
	item?: string
	switchValue?: boolean
	orderCustomer?: string
	rootOrgId?: string
	page_num?: number | string
	page_size?: number | string
	orno?: string
	orderTime?: string[]
	itemNameAllLike?: string
	orderDeliveryInfoCodeAllLike?: string
	vehicleLicenseNoAllLike?: string
	warehouseCode?: string | number
	dispatchDate?: Array<string>
	inputTime?: Array<string>
}

interface Columns {
	corn: string
	cwar: string
	didl: number
	dldt: string
	item: string
	item_dsca: string
	odat: string
	ofbp: string
	ofbp_seak: string
	oref: string
	orno: string
	pono: string
	qoor: number
	refa: string
	refb: string
	sotp: string
	sqnb: number
}

// interface WareHousesProps {
// 	erpSellableStockQuantity: number
// 	omsSellableStockQuantity: number
// 	stockQuantity: number
// 	warehouseCode: string
// }

interface TableInfoHandlerProps {
	params: Params
	history: Partial<HistoryState>
	state: Partial<State>
}

export type { Locations, Pagination, State, ExportState, Columns, TableInfoHandlerProps, ICustomerValue, IOptions, Params, PageState }
