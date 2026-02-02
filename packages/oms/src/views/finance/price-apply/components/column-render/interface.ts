import { todoTaskType } from "../../estimated-price/interface"
import { Item } from "../interface"

interface ColumnWidgetProps {
	id: string,
	record: Item
	editTable: boolean
	dataIndex: string
	index: number
	detail: any
	state: any
	dict: any,
	todoTask: todoTaskType
	disabled?: boolean
	namePath?: string
}

type WidgetProps = Omit<ColumnWidgetProps, 'editTable'>

export type { WidgetProps, ColumnWidgetProps }
