import { WidgetProps } from '@/components/form-render'

interface FCP extends WidgetProps {
	value: Partial<Columns>[]
}

interface State {
	loading: boolean
	list: Partial<Columns>[]
}

interface Columns {
	id: number
	shippedQty: number
	signedQty: number
	commodityQty: number
	allocatedQty: number
	canApplyQty: number
	deliveryPlanItemStatus: number
	currentApplyQty: number
	code: string
	saleCodeList: string[]
	erpOrderCodes: string[]
	originalDeliveryPlanItemId: number
	originalDeliveryPlanItemCode: string
	redevelopmentSatisfiable: number
	redevelopmentNotSatisfiableReason: string
	redevelopmentNotSatisfiableReasonMsg: string
	omsOrderItemCode: string
	grossWeight: number
	width: number
	depth: number
	height: number
}

export type { FCP, State, Columns }
