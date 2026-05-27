import { ICommodityInfo, ICommodityTableItem } from "../../../../interface"

interface ColumnWidgetProps {
    dataIndex: string
    index: number
    record: ICommodityTableItem
    commodityInfo: ICommodityInfo
    getPayableAmount: () => void
    deliveryId?: number
}

type WidgetProps = Omit<ColumnWidgetProps, 'editable'>

export type { WidgetProps, ColumnWidgetProps }
