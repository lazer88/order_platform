import { TOrderState, TProduct } from "../../../../interface"

interface ColumnWidgetProps {
	id: string
	editable: boolean
	dataIndex: string
	index: number
	record: TProduct
	isFromConsult: boolean
	state: TOrderState
	detail?: any
}

type WidgetProps = Omit<ColumnWidgetProps, 'editable'>

export type { WidgetProps, ColumnWidgetProps }
