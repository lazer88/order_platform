import { Location } from 'react-router-dom'
import { Columns as InvoicingColumns } from '../../interface'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState extends Partial<InvoicingColumns> {
	businessKey: string
	updateInit: boolean
	linkStatus: string
	path: string
}
interface State {
	loading: boolean
	sensitive: boolean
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
	estimatedUnitPrice: number
	orderDeliveryInfoId: number
	isEstimatedPriceApplication: boolean
}

interface InvoiceColumns {
	id: number
	type: number
	invoiceId: number
	invoiceTitle: string
	taxpayerCode: string
	depositBank: number
	branchBank: string
	bankAccount: string
	registrationProvinceName: string
	registrationProvinceCode: number
	registrationCityName: string
	registrationCityCode: number
	registrationDowntownName: string
	registrationDowntownCode: number
	registrationDetailAddress: string
	registrationPhone: string
	ticketCollector: string
	contactPhone: string
	ticketCollectionProvinceName: string
	ticketCollectionProvinceCode: number
	ticketCollectionCityName: string
	ticketCollectionCityCode: number
	ticketCollectionDowntownName: string
	ticketCollectionDowntownCode: number
	ticketCollectionDetailAddress: string
	ticketCollectionMail: string
	isDefault: number
}

type AddressInfoHandlerProps = (
	provinceCode?: number,
	provinceName?: string,
	cityCode?: number,
	cityName?: string,
	downtownCode?: number,
	downtownName?: string,
	details?: string
) => { code: (number | undefined)[]; region: (string | undefined)[]; details?: string } | undefined

export type { Locations, State, Columns, InvoiceColumns, AddressInfoHandlerProps }
