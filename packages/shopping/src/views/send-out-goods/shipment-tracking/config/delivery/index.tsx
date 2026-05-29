import { SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN, BASE_PATH, toPath, stripPath } from '@/const'
import { dict, WAREHOUSE_INFO, WAREHOUSE_INFO_MAP } from '../index'
import { rootOrgTree } from '@/const/async-resources'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import Template from '@/components/template'
import { Link } from 'react-router-dom'
import { Typography } from '@shared/deps/antd'
import { ChangeEvent } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'

const properties: Record<string, SchemaBase> = {
	orderCodeLike: {
		type: 'string',
		title: '订单号',
		placeholder: '请输入订单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	
	deliveryInfoDetailCodeLike: {
		type: 'string',
		title: '发货单行号',
		placeholder: '请输入发货单行号',
		props: {
			allowClear: true,
			maxLength: 21,
			onInput: (e: React.ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.replace(/[^\d]/g, '')
				return e
			}
		}
	},
	deliveryPlanItemStatusList: {
		type: 'array',
		title: '发货计划明细行状态',
		placeholder: '请选择发货计划明细行状态',
		widget: 'select',
		props: {
			allowClear: true,
			mode: 'multiple',
			maxTagCount: 1,

			options: dict.map.order_delivery_plan_item_status
		}
	},
	deliveryPlanItemCodeLike: {
		type: 'string',
		title: '发货计划明细行号',
		placeholder: '请输入',
		props: {
			allowClear: true,
			maxLength: 21,
			onInput: (e: React.ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.replace(/[^\d]/g, '')
				return e
			}
		}
	},
	omsOrderItemCodeLike: {
		type: 'string',
		title: 'OMS订单行号',
		placeholder: '请输入OMS订单行号',
		props: {
			allowClear: true,
			maxLength: 21,
			onInput: (e: ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.replace(/[^\d]/g, '')
				return e
			}
		}
	},
	commodityModelLike: {
		type: 'string',
		title: '型号',
		placeholder: '请输入商品型号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	commodityCodeLike: {
		type: 'string',
		title: '商品编码（成品码）',
		placeholder: '请输入',
		props: {
			allowClear: true
		}
	},
	codeLike: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入发货单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	priceApplicationPriceCodeLike: {
		type: 'string',
		title: '价格编号',
		placeholder: '请输入价格编号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	deliveryCreatedTime: {
		type: 'array',
		title: '申请发货时间',
		widget: 'dateRangePlus',
		props: {
			allowClear: true,
			cycle: 6,
			cycleUnit: 'month'
		}
	},
	plannedDeliveryTime: {
		type: 'array',
		title: '计划发货时间',
		widget: 'dateRangePlus',
		props: {
			allowClear: true,
			cycle: 3,
			cycleUnit: 'month'
		}
	},
	deliveryTypeList: {
		type: 'array',
		title: '配送类型',
		placeholder: '请选择配送类型',
		widget: 'select',
		props: {
			allowClear: true,
			mode: 'multiple',
			maxTagCount: 1,

			options: dict.map.order_delivery_type
		}
	},
	isBilling: {
		type: 'boolean',
		title: '是否开单',
		placeholder: '请选择是否开单',
		widget: 'select',
		props: {
			allowClear: true,
			options: [
				{
					label: '是',
					value: true
				},
				{
					label: '否',
					value: false
				}
			]
		}
	},
	erpOrderCodeLike: {
		type: 'string',
		title: '销售单号',
		placeholder: '请输入销售单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	warehouseCode: {
		type: 'string',
		title: '发货仓库',
		placeholder: '请选择发货仓库',
		widget: 'select',
		props: {
			allowClear: true,
			options: WAREHOUSE_INFO
		}
	},
	rootOrgId: {
		type: 'number',
		title: '所属公司',
		placeholder: '请选择所属公司',
		widget: 'treeSelect',
		props: {
			allowClear: true,
			showSearch: true,
			fieldNames: {
				value: 'rootOrgId',
				label: 'name',
				children: 'children'
			},
			treeNodeFilterProp: 'name',
			popupMatchSelectWidth: false,
			treeData: rootOrgTree
		}
	},
	customerNameLike: {
		type: 'string',
		title: '客户名称',
		placeholder: '请输入客户名称',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	erpTransferCodeLike: {
		type: 'string',
		title: '转移单号',
		placeholder: '请输入转移单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	notificationNumLike: {
		type: 'string',
		title: '发货通知单号',
		placeholder: '请输入发货通知单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	approvalTime: {
		type: 'array',
		title: '审批通过时间',
		widget: 'dateRangePlus',
		props: {
			allowClear: true,
			cycle: 6,
			cycleUnit: 'month'
		}
	},
	wpOrderCodeLike: {
		type: 'string',
		title: '网批订单号',
		placeholder: '请输入网批订单号',
		props: {
			allowClear: true,
			maxLength: 17,
			onInput: (e: ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.replace(/[^\d]/g, '')
				return e
			}
		}
	},
	wpOrderLineCodeLike: {
		type: 'string',
		title: '网批订单行号',
		placeholder: '请输入网批订单行号',
		props: {
			allowClear: true,
			maxLength: 32,
			onInput: (e: ChangeEvent<HTMLInputElement>) => {
				e.target.value = e.target.value.replace(/[^\d]/g, '')
				return e
			}
		}
	},
}

enum ORDER_DELIVERY_STATUS_TYPE {
	WARNING = 'warning',
	DANGER = 'danger',
	SUCCESS = 'success',
	SECONDARY = 'secondary'
}

const ORDER_DELIVERY_STATUS_MAP: [ORDER_DELIVERY_STATUS_TYPE, number[]][] = [
	[ORDER_DELIVERY_STATUS_TYPE.WARNING, [77, 81, 82, 83, 121]],
	[ORDER_DELIVERY_STATUS_TYPE.DANGER, [23, 84]],
	[ORDER_DELIVERY_STATUS_TYPE.SUCCESS, [17, 121]],
	[ORDER_DELIVERY_STATUS_TYPE.SECONDARY, []]
]

const ORDER_DELIVERY_DETAIL_STATUS_MAP: [ORDER_DELIVERY_STATUS_TYPE, number[]][] = [
	[ORDER_DELIVERY_STATUS_TYPE.WARNING, [73, 81, 82, 83, 133]],
	[ORDER_DELIVERY_STATUS_TYPE.DANGER, []],
	[ORDER_DELIVERY_STATUS_TYPE.SUCCESS, [134, 137]],
	[ORDER_DELIVERY_STATUS_TYPE.SECONDARY, []]
]

const columns: ColumnsType<Partial<Columns>> = [
	{
		fixed: 'left',
		width: 60,
		title: '序号',
		dataIndex: 'index',
		render: (value, record, index) => {
			return index + 1
		}
	},
	{
		fixed: 'left',
		width: 180,
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCode',
		ellipsis: { showTitle: true },
		render: (value, record) => {
			const { orderDeliveryInfoId } = record
			const url = '/send-out-goods/send-order/detail'
			return (
				<Template type="link" src={url} fillers={value}>
					<Link to={`${url}`} state={{ id: orderDeliveryInfoId, path: url.replace(/\/[^\/]*$/, '') }}>
						{value}
					</Link>
				</Template>
			)
		}
	},
	{
		fixed: 'left',
		width: 170,
		title: '订单号',
		dataIndex: 'orderInfoCode',
		ellipsis: { showTitle: true },
		render: (value, record) => {
			const { orderInfoId } = record
			const url = '/order-center/order/detail'
			return (
				<Template type="link" src={url} fillers={value}>
					<Link to={url} state={{ id: orderInfoId, path: url.replace(/\/[^\/]*$/, '') }}>
						{value}
					</Link>
				</Template>
			)
		}
	},
	{
		fixed: 'left',
		width: 180,
		title: '月计划单号',
		dataIndex: 'orderMonthPlanCode',
		render: (value, record) => {
			const { orderMonthPlanId } = record
			return (
				<Template type="link" src="/monthly/plan/detail" fillers={value || '--'}>
					<Template open={!!orderMonthPlanId} fillers={value || '--'}>
						<Link to={toPath('/monthly/plan/detail')} state={{ id: orderMonthPlanId }}>
							{value || '--'}
						</Link>
					</Template>
				</Template>
			)
		}
	},
	{
		width: 180,
		title: '网批订单号',
		dataIndex: 'wpOrderCode',
		render: value => {
			return value || '--'
		}
	},
	{
		width: 180,
		title: '网批订单行号',
		dataIndex: 'wpOrderLineCode',
		render: value => {
			return value || '--'
		}
	},
	{
		fixed: 'left',
		width: 120,
		title: '发货单状态',
		dataIndex: 'deliveryStatus',
		render: value => {
			const [type] = ORDER_DELIVERY_STATUS_MAP.find(([_, list]) => list.includes(value)) || []
			return (
				<Typography.Link type={type} strong>
					{dict.order_delivery_status?.[value]}
				</Typography.Link>
			)
		}
	},
	{
		title: '发货单行号',
		dataIndex: 'orderDeliveryInfoDetailCode'
	},
	{
		width: 120,
		title: '开单状态',
		dataIndex: 'billingStatusName',
		render: value => {
			return value || '--'
		}
	},
	{
		width: 180,
		title: '发货计划明细行号',
		dataIndex: 'code'
	},
	{
		width: 180,
		title: 'OMS订单行号',
		dataIndex: 'omsOrderItemCode',
		render: value => {
			return value || '--'
		}
	},
	{
		width: 120,
		title: '发货计划明细行状态',
		dataIndex: 'deliveryPlanItemStatus',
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
		width: 120,
		title: '配送类型',
		dataIndex: 'deliveryType',
		render: value => {
			return dict.order_delivery_type?.[value]
		}
	},
	{
		title: '配送信息',
		dataIndex: 'consigneeInfoStr'
	},
	{
		title: '型号',
		dataIndex: 'commodityModel'
	},
	{
		title: '成品码',
		dataIndex: 'commodityCode'
	},
	{
		width: 120,
		title: '排产-批次号',
		dataIndex: 'batchNum',
		render: value => {
			return value || '--'
		}
	},
	{
		width: 120,
		title: '发货-批次号',
		dataIndex: 'deliveryBatchNum',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '客户名称',
		dataIndex: 'customerName'
	},
	{
		title: '所属公司',
		dataIndex: 'rootOrgName'
	},
	{
		title: '发货仓库',
		dataIndex: 'warehouseCode',
		render: value => {
			return WAREHOUSE_INFO_MAP?.[value]
		}
	},
	{
		title: '下单时间',
		dataIndex: 'createdTime',
		width: 180,
		sorter: (a, b) => a.createdTime! - b.createdTime!,
		render: text => {
			return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		align: 'right',
		title: '下单数量',
		dataIndex: 'commodityTotalQty'
	},
	{
		title: '申请发货时间',
		dataIndex: 'planItemCreatedTime',
		width: 180,
		render: text => {
			return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '审批通过时间',
		dataIndex: 'approvalTime',
		width: 180,
		render: text => {
			return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '计划发货时间',
		dataIndex: 'plannedDeliveryTime',
		width: 180,
		render: text => {
			return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	// {
	// 	title: '已申请发货数量',
	// 	dataIndex: 'requestedShipmentQty',
	// 	width: 140,
	// 	align: 'right'
	// },
	// {
	// 	align: 'right',
	// 	title: ' 未申请发货数量',
	// 	width: 140,
	// 	dataIndex: 'noRequestedShipmentQty'
	// },
	{
		align: 'right',
		title: '申请发货数量',
		dataIndex: 'applyDeliveryQty'
	},
	// {
	// 	align: 'right',
	// 	title: '未申请发货数量',
	// 	dataIndex: 'unApplyDeliveryQty'
	// },
	{
		title: '价格类型',
		dataIndex: 'commodityPriceType',
		// ellipsis: {
		// 	showTitle: true
		// },
		render: (value, record) => {
			const { priceType } = record
			const fillers = value != 0 ? dict?.commodity_price_type?.[value] : '--'
			return (
				<Template open={!!priceType} fillers={fillers}>
					{priceType}
				</Template>
			)
		}
	},
	{
		align: 'right',
		title: '实际发货数量',
		dataIndex: 'shippedQty'
	},
	{
		title: '实际发货时间',
		dataIndex: 'deliveryTime',
		width: 180,
		render: text => {
			return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
		}
	},
	{
		title: '销售单号',
		dataIndex: 'saleCode',
		render: value => {
			return value || '--'
		}
	},
	{
		title: 'ERP转移单号',
		dataIndex: 'erpTransferCode',
		render: value => {
			return value || '--'
		}
	},
	{
		align: 'right',
		title: 'ERP未发数量',
		dataIndex: 'erpUnshippedQty',
		render: value => {
			return value ?? '--'
		}
	},
	{
		title: '发货通知单号',
		dataIndex: 'notificationNum',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '已取消数量',
		width: 120,
		align: 'right',
		dataIndex: 'canceledQty',
		render: (text: string) => <div style={{ textAlign: 'end' }}>{text ?? 0}</div>
	},
	{
		align: 'right',
		title: '已申请但未发数量',
		dataIndex: 'applyNoShippedQty'
	},
	{
		align: 'right',
		title: '已排车数量',
		dataIndex: 'allocatedQty'
	},
	{
		align: 'right',
		title: '已签收数量',
		dataIndex: 'signedQty'
	}
]

export { properties, columns }
