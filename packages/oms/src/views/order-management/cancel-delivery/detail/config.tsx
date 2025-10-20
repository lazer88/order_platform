import { ColumnsType } from 'antd/es/table'
import { ICommodityDetail } from './interface'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import Template from '@/components/template'
import { Typography } from 'antd'

const dict = await DictHandler('order_warehouse_info,order_delivery_plan_item_status', {
	structure: ObjectMapStructure
})

export const headerSchema = [
	{
		title: '创建人',
		dataIndex: 'createdByName'
	}
]

enum ORDER_DELIVERY_STATUS_TYPE {
	WARNING = 'warning',
	DANGER = 'danger',
	SUCCESS = 'success',
	SECONDARY = 'secondary'
}

export const ORDER_DELIVERY_DETAIL_STATUS_MAP: [ORDER_DELIVERY_STATUS_TYPE, number[]][] = [
	[ORDER_DELIVERY_STATUS_TYPE.WARNING, [73, 81, 82, 83, 133]],
	[ORDER_DELIVERY_STATUS_TYPE.DANGER, []],
	[ORDER_DELIVERY_STATUS_TYPE.SUCCESS, [134, 137]],
	[ORDER_DELIVERY_STATUS_TYPE.SECONDARY, []]
]

export const getDetailColumns = () => {
	const columns: ColumnsType<ICommodityDetail> = [
		{
			title: '序号',
			width: 120,
			dataIndex: 'index',
			fixed: 'left',
			render: (value: string, record: ICommodityDetail, index: number) => <>{index + 1}</>
		},
		{
			title: '发货单号',
			dataIndex: 'deliveryInfoCode',
			width: 180
		},
		{
			title: '发货计划明细行号',
			dataIndex: 'deliveryPlanItemCode',
			width: 180
		},
		{
			title: '明细行状态',
			dataIndex: 'deliveryPlanItemStatus',
			width: 150,
            render: (value, record) => {
                const [type] = ORDER_DELIVERY_DETAIL_STATUS_MAP.find(([_, list]) => list.includes(value)) || []
				return (
					<Template open={!!dict.order_delivery_plan_item_status?.[value]} fillers={'--'}>
						<Typography.Link type={type} strong>
							{dict.order_delivery_plan_item_status?.[value]}
						</Typography.Link>
					</Template>
				)
            }
		},
		{
			title: '发货基地',
			dataIndex: 'warehouseCode',
			width: 180,
			render: value => {
				return dict?.order_warehouse_info?.[value] ?? '--'
			}
		},
		{
			title: '型号',
			dataIndex: 'commodityModel',
			width: 180
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			width: 180
		},
		{
			title: '商品数量',
			dataIndex: 'commodityQty',
			width: 150
		},
		{
			title: '销售单号',
			dataIndex: 'erpOrderCode',
			width: 180,
            render: value => value ?? '--'
		},
		{
			title: '已下达数量',
			dataIndex: 'releaseQty',
			width: 150,
            render: value => value ?? 0
		},
		{
			title: '已排车数量',
			dataIndex: 'allocatedQty',
			width: 150
		},
		{
			title: '已发货数量',
			dataIndex: 'shippedQty',
			width: 150
		},
		{
			title: '已取消数量',
			dataIndex: 'canceledQty',
			width: 150
		},
		{
			title: '可取消数量',
			dataIndex: 'canCanceledQty',
			width: 150
		},
		{
			title: '本次申请数量',
			dataIndex: 'applyCancelQty',
			width: 180
		}
	]
	return columns
}

export const getFailReasonColumns = () => {
	const columns = [
		{ title: '发货计划明细行号', dataIndex: 'deliveryPlanItemCode' },
		{ title: '型号', dataIndex: 'commodityModel' },
		{ title: '失败原因', dataIndex: 'reason' }
	]
	return columns
}
