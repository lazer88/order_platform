interface Columns {
	priceType?: string
	createdTime: number
	deliveryTime: number
	orderDeliveryInfoId: number
	orderInfoId: number
	orderMonthPlanId: number
	consigneeInfo: {
		deliveryType: string
		deliveryMethod: string
		consigneeName: string
		consigneePhoneNumber: string
	}
}

interface ExportState {
	disabled: boolean
	timeStart: number
	timeEnd: number
}

interface AdvanceBillFailColumns {
	code: string
	commodityCode: string
	errorMsg: string
}
interface State {
	loading: boolean
	total: number
	export: boolean
}
export type { Columns, ExportState, AdvanceBillFailColumns, State }
