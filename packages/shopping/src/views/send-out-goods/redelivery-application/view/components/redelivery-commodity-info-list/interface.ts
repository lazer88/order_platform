import { WidgetProps } from '@/components/form-render'

interface FCP extends WidgetProps {
	value: Partial<Columns>[]
}

interface Columns {
	id: number
	currentApplyQty: number
	originalDeliveryPlanItemId: number
	redevelopmentSatisfiable: number
	redevelopmentNotSatisfiableReason: number
	redevelopmentNotSatisfiableReasonMsg: string
}

export type { FCP, Columns }
