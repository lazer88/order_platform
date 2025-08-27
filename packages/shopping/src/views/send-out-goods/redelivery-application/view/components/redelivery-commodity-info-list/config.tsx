import { Space, Table, Typography } from '@shared/deps/antd'
import { ColumnsType, BaseType } from '@shared/deps/antd'
import { Columns } from './interface'
import { dict } from '../../../config'
import Template from '@/components/template'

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
		dataIndex: 'originalDeliveryPlanItemCode'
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
			const content = dict.order_delivery_detail_status?.[value]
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
		render: (value: string) => {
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
		title: '销售单号',
		dataIndex: 'erpDTOList',
		render: (value: Partial<{ orderDeliveryPlanItemId: number; erpOrderCode: string }>[], record) => {
			const { originalDeliveryPlanItemId } = record
			const content = value?.map((item, index) => {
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
			return (
				<Template open={!!value?.length} fillers={'--'}>
					<Space direction="vertical">{content}</Space>
				</Template>
			)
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
		title: '是否改发满足要求',
		render: (_, record) => {
			const {
				redevelopmentSatisfiable,
				redevelopmentNotSatisfiableReason = 0,
				redevelopmentNotSatisfiableReasonMsg
			} = record
			const text = redevelopmentSatisfiable
				? '是'
				: '否，原因：' +
				  dict.order_delivery_redevelopment_not_satisfiable_reason?.[redevelopmentNotSatisfiableReason] +
				  redevelopmentNotSatisfiableReasonMsg
			return text ?? '--'
		}
	}
]

export { Summary, columns }
