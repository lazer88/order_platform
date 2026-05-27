import { Schema } from '@/components/form-render'

interface FCP {
	current: number
}

interface State {
	fold: boolean
	data: Partial<Columns>[]
	total: number
	pagination: {
		page: number
		size: number
	}
}

interface Columns {
	id: number
	customerId: number
	customerName: string
	commodityCode: string
	commodityModel: string
	commodityUnit: string
	productLine: number
	supplier: number
	supplierName: string
	supplierOutletsId: number
	commodityPrice: number
	shippedQty: number
	appliedInvoicesQty: number
	currentInvoiceQuantity: number
	batchNum: string
	orderDeliveryInfoCode: string
	orderDeliveryInfoId: number
	productionCode: string
	channelOutletsId: number
	specifiedPriceName: string
	priceApplicationCode: string
	commodityPriceType: number
	deliveryInfoType: number
	sceneType: number
	specifiedPriceType: number
	priceApplicationPriceCode: string
	priceCode?: string
	releaseQty: number
	commodityQty: number
	category: number
	invoiceCategory: number
	priceApplicationNature: number
	deliveryRefundSupplementStatus: number
}

interface SchemeConfig {
	fold: boolean
}

type GetSchemeProps = (config: Partial<SchemeConfig>) => Schema

export type { FCP, State, Columns, GetSchemeProps }
