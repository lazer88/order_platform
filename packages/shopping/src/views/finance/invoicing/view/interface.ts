import { Location } from 'react-router-dom'
import { Columns as InvoiceColumns } from '../interface'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState extends Partial<InvoiceColumns> {
	updateInit: boolean
	businessKey: string
	path: string
}

interface State {
	loading: boolean
	data: Partial<{
		code: string
		applicationStatus: number
		invoiceStatus: number
		purchaserOutletsName: string
		sellerSubjectName: string
		applicantName: string
		applicantOwnerOrgPath: string
		applicationTime: string
		invoiceType: number
		invoiceNo: string
		invoiceCode: string
		invoiceDate: number
		recipient: string
	}>
}

interface Columns {
	orderInfoCode: string
	deliveryLineCode: string
	orderDeliveryInfoCode: string
	projectName: string
	projectCode: string
	commodityModel: string
	commodityCode: string
	productionCode: string
	batchNum: string
	saleCode: string
	deliveryTime: number
	priceType: string
	priceCode: string
	taxPrice: number
	applyDeliveryQty: number
	shippedQty: number
	applyInvoiceQty: number
	currentInvoiceQty: number
	taxRate: number
	deliveryInfoDetailId: number
	actualShippedQty: number
	applyInvoiceQtyExcludingCurrent: number
	saleOrder: string
	orderCreatedTime: number
	equipmentDeliveryAddress: Partial<{ provinceName: string }>
	deliveryCreatedTime: number
	paymentTime: number
}

export type { Locations, State, Columns }
