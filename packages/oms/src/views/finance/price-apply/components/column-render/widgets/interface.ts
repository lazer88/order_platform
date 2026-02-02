import { Item, todoTaskType } from "../../interface"

interface ColumnWidgetProps {
	id: string
	editTable: boolean
	dataIndex: string
	index: number
	logisticsCompany: string
	isSelected: boolean
	paymentMethod: number
}

interface editRowProps {
	record: Item
	dataIndex: string
	detail: any
	state: any
	dict: any,
	todoTask: todoTaskType
	disabled?: boolean
	namePath?: string
}

type WidgetProps = Omit<ColumnWidgetProps, 'editTable'>

export type { WidgetProps, ColumnWidgetProps, editRowProps }
