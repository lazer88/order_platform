import { PAItem } from "../../interface"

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
	record: PAItem
	dataIndex: string
	state: any,
	detail: any,
	status: number,
	sceneType: number,
	disabled?: boolean
	namePath?: string
	dict:any
}

type WidgetProps = Omit<ColumnWidgetProps, 'editTable'>

export type { WidgetProps, ColumnWidgetProps, editRowProps }
