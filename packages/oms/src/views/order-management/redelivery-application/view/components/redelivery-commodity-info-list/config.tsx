import { Space, Table, Typography } from '@shared/deps/antd'
import { ColumnsType, BaseType } from '@shared/deps/antd'
import { Columns } from './interface'
import Template from '@/components/template'
import { DictHandler } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import { dict } from '../../config'
import _ from 'lodash'

const order_delivery_detail_status = await DictHandler('order_delivery_detail_status', { structure: STRUCTURE.OBJECT })

const { Summary } = Table

const columns: ColumnsType<Partial<Columns>> = [
	{
		fixed: 'left',
		width: 80,
		align: 'center',
		title: '序号',
		render: (_, record, index) => {
			return index + 1
		}
	},
	{
		fixed: 'left',
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCode'
	},
	{
		title: '发货单计划明细行号',
		dataIndex: 'code'
	},
	{
		title: 'OMS订单行号',
		dataIndex: 'omsOrderItemCode'
	},
	{
		title: '明细行状态',
		dataIndex: 'deliveryPlanItemStatus',
		render: (value: number) => {
			const TYPE_MAP = {
				secondary: [81],
				success: [82, 134, 136, 137],
				warning: [83, 135, 143],
				danger: [73],
				link: [133, 142]
			}
			const [type] = (Object.entries(TYPE_MAP).find(([key, list]) => list.includes(value)) ?? []) as unknown as [
				BaseType
			]
			const content = order_delivery_detail_status?.[value]
			return (
				<Template
					open={(type as string) === 'link'}
					fillers={
						<Typography.Text type={type} strong>
							{content}
						</Typography.Text>
					}
				>
					<Typography.Link strong>{content}</Typography.Link>
				</Template>
			)
		}
	},
	{
		title: '发货基地',
		dataIndex: 'warehouseCode',
		render: value => {
			return dict.order_warehouse_info?.[value]
		}
	},
	{
		title: '商品型号',
		dataIndex: 'commodityModel'
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode'
	},
	{
		align: 'right',
		title: '毛重（KG）',
		dataIndex: 'grossWeight',
		render: value => {
			return value ?? '--'
		}
	},
	{
		align: 'right',
		title: '体积（CGM）',
		render: (value, record) => {
			const { width = 0, depth = 0, height = 0 } = record
			return _.round((width * depth * height) / 1000000000, 2)
		}
	},
	{
		align: 'right',
		title: '宽深高（mm）',
		render: (value, record) => {
			const { width, depth, height } = record
			return `${width || '--'},${depth || '--'},${height || '--'}`
		}
	},
	{
		title: '发货批次号',
		dataIndex: 'deliveryBatchNum',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '销售单号',
		dataIndex: 'erpDTOList',
		render: (value: Partial<{ orderDeliveryPlanItemId: number; erpOrderCode: string }>[], record) => {
			const { originalDeliveryPlanItemId } = record
			const content = value?.length
				? value.map((item, index) => {
						const { orderDeliveryPlanItemId, erpOrderCode } = item
						return (
							<Template
								open={orderDeliveryPlanItemId !== originalDeliveryPlanItemId}
								fillers={erpOrderCode}
								key={index}
							>
								<Typography.Link>{erpOrderCode}</Typography.Link>
							</Template>
						)
				  })
				: '--'
			return <Space direction="vertical">{content}</Space>
		}
	},
	{
		align: 'right',
		title: '商品数量',
		dataIndex: 'commodityQty'
	},
	{
		align: 'right',
		title: '已下达数量',
		dataIndex: 'releaseQty',
		render: value => {
			return value ?? '--'
		}
	},
	{
		align: 'right',
		title: '已发货数量',
		dataIndex: 'shippedQty'
	},
	{
		align: 'right',
		title: '已排车数量',
		dataIndex: 'allocatedQty'
	},
	{
		align: 'right',
		title: '商品数量（提单时）',
		dataIndex: 'commodityQtySubmit'
	},
	{
		align: 'right',
		title: '可申请数量（提单时）',
		dataIndex: 'canApplyQtySubmit'
	},
	{
		align: 'right',
		title: '本次申请数量（提单时）',
		dataIndex: 'currentApplyQty'
	},
	{
		align: 'right',
		title: '基地库存',
		dataIndex: 'erpSellableStockQuantity'
	}
]

export { Summary, columns }
