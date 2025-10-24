import { Location as RouterLocation } from 'react-router-dom'
import { Columns } from './components/commodity-select'
import { Columns as InvoiceCommodityColumns } from './components/invoice-filling/widgets/commodity/interface'

interface Location extends RouterLocation {
	state: Partial<Hsitory> | null
}

interface Hsitory {
	id: number
	active: number
	status: number
	commoditySelect: Partial<CommoditySelect>
	invoiceFilling: Partial<InvoiceFilling>
}

interface State {
	submit: boolean
	fail: Partial<Fail>
}

interface CommoditySelect {
	formData: Partial<{ channelOutletsId: number; actualDeliveryTimeStart: string; actualDeliveryTimeEnd: string }>
	selectedRows: Partial<Columns>[]
	pagination: Partial<{ page: number; size: number }>
	params: object
}

interface InvoiceFilling {
	invoiceId: number
	formData: Partial<{
		customerName: string
		supplierName: string
		recipientIdList: number[]
		commodityList: Partial<InvoiceCommodityColumns>[]
		type: number
	}>
}

interface ContentRef {
	submit: () => Promise<void>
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

interface SubmitResult {
	failCommodityList: Partial<FailCommodityColumns>[]
	msg: string
	result: boolean
}

interface Fail {
	open: boolean
	msg: React.ReactNode
	commodityList: Partial<FailCommodityColumns>[]
}

export type { Location, State, CommoditySelect, InvoiceFilling, ContentRef, FailCommodityColumns, SubmitResult, Fail }
