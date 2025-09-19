import { downloadOrderLinkOpptyFile } from "@/api/order/detail"
import { DictHandler, downLoadFileFromID, showFileStringByLength } from "@/utils/common"
import { DownloadOutlined } from "@ant-design/icons"
import { ColumnsType } from '@shared/deps/antd'
import { TProduct } from "./interface"
import dayjs from '@shared/deps/dayjs'
import { ObjectMapStructure } from "@/utils/dict.handler"
import FileShow from "@/components/file-show"
const dict = await DictHandler(
    'order_type,order_line_status,order_production_task_detail_assign_base,order_production_task_production_schedule_status',
    {
        structure: ObjectMapStructure
    }
)
type TFile = {
    id: number
    name: string
    ossUrl: string
    size: number
}
const baseColumns = () => {
    return [
        {
            value: 'createdByName',
            label: '创建人：',
            span: 8,
        },
        {
            value: 'reason',
            label: '原因说明：',
            span: 8,
        },
        {
            value: 'orderFileDTOList',
            label: '附件：',
            span: 8,
            render: (value: TFile[]) => <FileShow file={value?.map(v => ({ ...v, fileName: v.name, src: v.ossUrl, id: v.id, size: v.size }))}></FileShow>
        },
    ]
}
const productColumns = () => {
    const columns: ColumnsType<TProduct> = [
        {
            width: 70,
            title: '序号',
            dataIndex: 'key',
            render: (text: string, record, index: number) => <>{index + 1}</>
        },
        {
            width: 150,
            title: '订单号',
            dataIndex: 'orderInfoCode'
        },
        {
            width: 150,
            title: '订单明细行号',
            dataIndex: 'orderInfoLineCode'
        },
        // {
        //     width: 150,
        //     title: '明细行状态',
        //     dataIndex: 'status',
        //     render: val => {
        //         return val ? dict?.order_line_status?.[val] : '--'
        //     }
        // },
        {
            width: 200,
            title: '型号',
            dataIndex: 'commodityModel'
        },
        {
            width: 150,
            title: '商品编码',
            dataIndex: 'commodityCode'
        },
        {
            width: 150,
            title: '商品数量',
            dataIndex: 'commodityTotalQty'
        },
        {
            width: 150,
            title: '批次号',
            dataIndex: 'batchNum',
            render: value => value ?? '--'
        },
        {
            width: 150,
            title: '产地',
            dataIndex: 'productionBase',
            render: value => value ? dict?.order_production_task_detail_assign_base?.[value] : '--'
        },
        {
            width: 150,
            title: '排产时间',
            dataIndex: 'productionScheduleDate',
            render: value => value ? dayjs(value).format('YYYY-MM-DD') : '--'
        },
        {
            width: 150,
            title: '排产数量',
            dataIndex: 'productionScheduledQuantity',
            render: value => value ?? '--'
        },
        {
            width: 150,
            title: '排产状态',
            dataIndex: 'productionScheduleStatus',
            render: value => value ? dict?.order_production_task_production_schedule_status?.[value] : '--'
        },
        {
            width: 150,
            title: '完工数量',
            dataIndex: 'completionQty'
        },
        {
            width: 150,
            title: '完工时间',
            dataIndex: 'completionDate',
            render: value => value ? dayjs(value).format('YYYY-MM-DD') : '--'
        },
        {
            width: 150,
            title: '已申请发货数量',
            dataIndex: 'requestedShipmentQty'
        },
        {
            width: 150,
            title: '已排车数量',
            dataIndex: 'arrangeNum'
        },
        {
            width: 150,
            title: '已发货数量',
            dataIndex: 'shippedQtySum'
        },
        {
            width: 150,
            title: '已取消数量',
            dataIndex: 'canceledQty'
        },
        {
            width: 150,
            title: '可取消数量',
            dataIndex: 'canCanceledQty'
        },

        {
            width: 150,
            title: '本次申请数量',
            align: 'right',
            dataIndex: 'applyCancelQty'
        },
    ]
    return columns
}
export { baseColumns, productColumns }