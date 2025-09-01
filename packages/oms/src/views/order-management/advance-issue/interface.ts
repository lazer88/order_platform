import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	formData: Partial<FormData>
	pagination?: Pagination
	params?: object
}

interface FormData {
	date: [string, string]
}

interface Pagination {
	page: number
	size: number
}

interface Item {
	id: any
	orderDeliveryInfoCode: string
	orderInfoCode: string
	code: string
	omsOrderItemCode: string
	deliveryPlanItemStatus: number
	billingStatusName: number
	issueStatusName: string
	issueTime: string
	issueTypeName: string
	deliveryType: string
	commodityModel: string
	consigneeInfoStr: string
	commodityCode: string
	deliveryBatchNum: string
	customerName: string
	rootOrgName: string
	warehouseCode: string
	createdTime: string
	commodityTotalQty: number
	applyDeliveryQty: number
	planItemCreatedTime: number
	shippedQty: number
	deliveryTime: number
	saleCode: string
	erpUnshippedQty: number
	erpAdvanceQty: number
	applyNoShippedQty: number
	allocatedQty: number
	signedQty: number
	orderDeliveryInfoId: number
	orderInfoId: number
}

interface ProgressOptions {
	progressName: string
}

export type { Locations, HistoryState, Pagination, Item, ProgressOptions }
