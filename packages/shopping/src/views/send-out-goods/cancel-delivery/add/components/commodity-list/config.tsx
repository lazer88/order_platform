import { Form, InputNumber, Typography } from 'antd'
import { IOrderdeliveryPlanItem } from '@/interface/send-out-goods/cancel-delivery'
import { ColumnsType } from '@/components/table-config/interface'
import { DictHandler } from '@/utils'
import { ObjectMapStructure } from '@/utils/dict.handler'
import Template from '@/components/template'

const dict = await DictHandler('order_warehouse_info,order_delivery_plan_item_status,order_file_classification', {
	structure: ObjectMapStructure
})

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

export const getCommodityColumns = (
	remove: (record: IOrderdeliveryPlanItem & { deliveryInfoType?: number }) => void
) => {
	const columns: ColumnsType<IOrderdeliveryPlanItem & { deliveryInfoType?: number }> = [
		{
			title: '序号',
			width: 80,
			fixed: 'left',
			render: (value: string, record, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			width: 80,
			fixed: 'left',
			render: (value: string, record) => (
				<Typography.Link type="danger" onClick={() => remove(record)}>
					移除
				</Typography.Link>
			)
		},
		{
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode',
			width: 180
		},
		{
			title: '发货计划明细行号',
			dataIndex: 'code',
			width: 180
		},
		{
			title: '明细行状态',
			dataIndex: 'deliveryPlanItemStatus',
			width: 150,
			render: value => {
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
				return dict.order_warehouse_info?.[value] ?? '--'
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
			width: 180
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
			title: (
				<div>
					<span style={{ color: 'red' }}>*</span>本次申请数量
				</div>
			),
			fixed: 'right',
			dataIndex: 'applyCancelQty',
			width: 180,
			required: true,
			render: (value, record, index) => {
				return (
					<Form.Item
						name={['orderdeliveryPlanItemDTOList', index, 'applyCancelQty']}
						rules={[
							{
								required: true,
								message: '请输入本次申请数量'
							},
							{
								validator: async (rule, value, callback) => {
									if (value > record.canCanceledQty) {
										throw new Error('不能超过可取消数量')
									}
								}
							}
						]}
						initialValue={value}
					>
						{/* 默认回填数据，并且不能进行修改 */}
						<InputNumber
							// disabled={Number(record.deliveryInfoType) === 2}
							disabled={true}
                            precision={0}
							min={1}
							placeholder="请输入"
						></InputNumber>
					</Form.Item>
				)
			}
		}
	]
	return columns
}
