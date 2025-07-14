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

export type { Columns }
