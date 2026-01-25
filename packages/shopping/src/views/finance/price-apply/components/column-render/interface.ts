import { PAItem } from "../interface"

interface ColumnWidgetProps {
	id: string,
	record: PAItem
	editTable: boolean
	dataIndex: string
	index: number
	detail: any
	state: any
	status: number
	sceneType: number
	disabled?: boolean
	namePath?: string
}

type WidgetProps = Omit<ColumnWidgetProps, 'editTable'>

export type { WidgetProps, ColumnWidgetProps }
