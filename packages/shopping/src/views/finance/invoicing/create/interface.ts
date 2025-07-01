import { Location } from 'react-router-dom'
import { Columns } from './components/commodity-select/interface'
import { SetState } from 'ahooks/es/useSetState'

interface Locations extends Location {
	state: Partial<HistoryState & { id: number; current: number; currentCommodityList: Partial<Columns>[] }> | null
}

interface HistoryState {
	[key: string]: {
		formData: FormData
		pagination: Pagination
		selectedRowKeys: React.Key[]
		selectedRows: Partial<Columns>[]
		params: Params
		sensitive: boolean
		invoiceSelect: boolean
		invoiceId: number
	}
}

interface Pagination {
	page: number
	size: number
}

interface Params extends Pagination {}

interface State {
	current: number
	fail: Partial<Fail>
}

interface Fail {
	open: boolean
	msg: string
	commodityList: Partial<FailCommodityColumns>[]
}

interface FailCommodityColumns {
	deliveryInfoDetailId: number
	deliveryInfoCode: string
	commodityModel: string
	commodityCode: string
	productionCode: string
	batchNum: string
	appliedInvoicesQty: number
	failReason: string
}

interface InvoiceContextProps {
	loading: boolean
	submit: boolean
	setContext: SetState<Partial<Omit<InvoiceContextProps, 'setContext'>>>
}

interface FormData {
	type: number
}

interface SubmitResult {
	failCommodityList: Partial<FailCommodityColumns>[]
	msg: string
	result: boolean
}

export type { Locations, HistoryState, InvoiceContextProps, Fail, FailCommodityColumns, State, SubmitResult }
