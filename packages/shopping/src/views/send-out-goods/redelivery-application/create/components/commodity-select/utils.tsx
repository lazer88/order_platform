import { Columns } from './modal/interface'
import { Popover, Space, Typography } from '@shared/deps/antd'
import { BaseType } from 'antd/lib/typography/Base'
import { dict } from './modal/config'
import React from '@shared/deps/react'
import Template from '@/components/template'
import _ from '@shared/deps/lodash'

interface ColumnsHandlerProps {
	Actions: React.FC<Partial<Columns>>
}

const getColumnsHandler = (config: ColumnsHandlerProps) => {
	const { Actions } = config
	const columns = [
		{
			fixed: 'left',
			width: 70,
			align: 'center',
			title: '序号',
			render: (_: string, __: Partial<Columns>, index: number) => {
				return index + 1
			}
		},
		{
			fixed: 'left',
			width: 80,
			title: '操作',
			render: (_: string, record: Partial<Columns>, index: number) => {
				return <Actions {...record} />
			}
		},
		{
			fixed: 'left',
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode'
		},
		{
			title: '发货计划行号',
			dataIndex: 'code'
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
				const [type] = (Object.entries(TYPE_MAP).find(([key, list]) => list.includes(value)) ??
					[]) as unknown as [BaseType]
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
			title: '原发货基地',
			dataIndex: 'warehouseCode',
			render: (value: string) => {
				return dict.order_warehouse_info?.[value]
			}
		},
		{
			title: '商品型号',
			dataIndex: 'commodityModel',
			render: (value: string) => {
				return value || '--'
			}
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '销售单号',
			dataIndex: 'erpOrderCodes',
			render: (value: string[], record: Partial<Columns>) => {
				const { originalDeliveryPlanItemId, erpDTOList } = record
				return (
					<Template
						open={!!erpDTOList?.length}
						fillers={
							<Space direction="vertical">
								{value?.map((item, index) => {
									return <span key={index}>{item}</span>
								})}
							</Space>
						}
					>
						<Space direction="vertical">
							{erpDTOList?.map((item, index) => {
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
							})}
						</Space>
					</Template>
				)
			}
		},
		{
			width: 100,
			align: 'right',
			title: '商品数量',
			dataIndex: 'commodityQty'
		},
		{
			width: 120,
			align: 'right',
			title: '已下达数量',
			dataIndex: 'releaseQty'
		},
		{
			width: 120,
			align: 'right',
			title: '已排车数量',
			dataIndex: 'allocatedQty'
		},
		{
			width: 120,
			align: 'right',
			title: '已发货数量',
			dataIndex: 'shippedQty'
		},
		{
			width: 120,
			align: 'right',
			title: '可申请数量',
			dataIndex: 'currenCanApplyQty'
		},
		{
			fixed: 'right',
			width: 200,
			align: 'right',
			title: '本次申请数量',
			dataIndex: 'currentApplyQty'
		}
	]
	return columns
}

export { getColumnsHandler }
