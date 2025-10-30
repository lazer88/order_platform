import { WidgetProps } from '@/components/form-render'

interface Columns {
	orderInfoCode: string
	orderType: number
	commodityCode: string
	commodityModel: string
	productionCode: string
	estimatedPrice: number
	officialPrice: number
	priceType: string
	commodityQty: number
}

interface RefundAdjustmentByDelivery {
	id: number
	deliveryInfoCode: string
	type: number
	amount: number
	status: number
	subStatus: number
	frozenOrThawedDifference: number
	createdTime: number
	completeTime: number
	refundSupplementDetailList: Partial<Columns>[]
}

interface TransactionBillByDelivery {
	tradeBillNo: string
	walletId: string
	walletName: string
	accountId: string
	accountName: string
	tradeType: number
	tradeAmount: number
	tradeCreatedTime: number
	tradeClosedTime: number
	tradeStatus: number
	scene: number
}

type RefundAdjustmentInfo = {
	refundAdjustment: RefundAdjustmentByDelivery
	transactionBill: Partial<TransactionBillByDelivery>[]
}

interface FCP extends Omit<WidgetProps, 'value'> {
	value: Partial<RefundAdjustmentInfo>
}

export type { Columns, RefundAdjustmentInfo, FCP }
