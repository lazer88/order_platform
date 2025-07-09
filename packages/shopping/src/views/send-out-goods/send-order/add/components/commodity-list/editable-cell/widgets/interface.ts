import { ICommodityInfo, ICommodityTableItem } from "../../../../interface"

interface ColumnWidgetProps {
    dataIndex: string
    index: number
    record: ICommodityTableItem
    commodityInfo: ICommodityInfo
    getPayableAmount: () => void
}

type WidgetProps = Omit<ColumnWidgetProps, 'editable'>

export type { WidgetProps, ColumnWidgetProps }