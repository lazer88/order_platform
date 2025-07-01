import { FORM_TYPE } from './config'

interface FCP {
	id?: number
	sensitive: boolean
	invoiceSelect?: boolean
	channelOutletsId?: number
	onChange?: (values: Partial<Columns>) => void
}

interface FCR {
	getInvoiceDefailt: () => Promise<Partial<Columns> | undefined>
}

interface State {
	type: FORM_TYPE
	open: boolean
	data?: Partial<Columns>[]
	invoiceType?: number
	id?: number
	loading: boolean
	submit: boolean
}

interface Columns {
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
	invoiceSelect: boolean
}

interface FormData extends Partial<Columns> {
	registrationAddress?: Partial<{
		code: number[]
		details: string
	}>
	ticketCollectionAddress?: Partial<{
		code: number[]
		details: string
	}>
}

export type { FCP, FCR, State, Columns, FormData }
