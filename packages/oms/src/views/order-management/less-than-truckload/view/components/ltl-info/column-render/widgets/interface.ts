interface ColumnWidgetProps {
	id: string
	editable: boolean
	dataIndex: string
	index: number
	logisticsCompany: string
	isSelected: boolean
	paymentMethod: number
}

type WidgetProps = Omit<ColumnWidgetProps, 'editable'>

export type { WidgetProps, ColumnWidgetProps }
