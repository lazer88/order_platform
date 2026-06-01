import { SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN, ADMIN_BASE_PATH, toAdminPath, stripAdminPath } from '@/const'
import { ColumnsType } from '@shared/deps/antd'
import { AdvanceBillFailColumns, Columns } from './interface'
import { Popover } from '@shared/deps/antd'
import { Link } from 'react-router-dom'
import { getTreesFromUsageScenario } from '@/api/order-management/shipment-tracking'
import { DictHandler } from '@/utils/common'
import { STRUCTURE } from '@/utils/dict.handler'
import Template from '@/components/template'
import themeConfigToken from '@/const/theme-config-token'
import dayjs from '@shared/deps/dayjs'
import { Typography } from 'antd/lib'
import { ChangeEvent } from 'react'

const keys = `order_warehouse_info,order_delivery_status,order_delivery_plan_item_status,order_delivery_type,commodity_price_type,order_delivery_method`
const dict = await DictHandler(keys, { structure: STRUCTURE.OBJECT_MAP })

const warehouseInfo = dict.map.order_warehouse_info?.map(e => ({
	label: `${e.value}-${e.label}`,
	value: e.value
}))

const warehouseMap = warehouseInfo?.reduce<Record<string, string>>((map, e) => {
	if (e.value) {
		map[e.value] = e.label
	}
	return map
}, {})

const rootOrgTreeHandler = () => {
	return new Promise(resolve => {
		getTreesFromUsageScenario({ rangeType: 1 })
			.then(({ data }) => {
				resolve(data)
			})
			.catch(() => {
				resolve([])
			})
	})
}

const rootOrgTree = await rootOrgTreeHandler()

const orderDeliveryStatusColorMapping: Record<string, string> = {
	17: themeConfigToken.colorSuccess,
	22: themeConfigToken.colorWarning,
	23: themeConfigToken.colorError,
	77: themeConfigToken.colorWarning,
	80: themeConfigToken.colorPrimary,
	81: themeConfigToken.colorWarning,
	82: themeConfigToken.colorWarning,
	83: themeConfigToken.colorWarning,
	84: themeConfigToken.colorError,
	121: themeConfigToken.colorWarning,
	122: themeConfigToken.colorSuccess,
	123: themeConfigToken.colorPrimary
}

const orderDeliveryDetailStatusColorMapping: Record<string, string> = {
	73: themeConfigToken.colorWarning,
	81: themeConfigToken.colorWarning,
	82: themeConfigToken.colorWarning,
	83: themeConfigToken.colorWarning,
	133: themeConfigToken.colorWarning,
	134: themeConfigToken.colorSuccess,
	135: themeConfigToken.colorPrimary,
	136: themeConfigToken.colorPrimary,
	137: themeConfigToken.colorSuccess,
	142: themeConfigToken.colorPrimary
}

const properties: SchemaBase = {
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
	deliveryInfoDetailCodeLike: {
		type: 'string',
		title: '发货单行号',
		placeholder: '请输入发货单行号',
		props: {
			allowClear: true,
			maxLength: 21,
			onInput: (e: ChangeEvent<HTMLInputElement>) => {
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
		enum: [true, false],
		enumNames: ['是', '否'],
		props: {
			allowClear: true
		}
	},
	erpOrderCodeLike: {
		type: 'string',
		title: '销售单号',
		placeholder: '请输入销售单号',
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
	warehouseCode: {
		type: 'string',
		title: '发货仓库',
		placeholder: '请选择发货仓库',
		widget: 'select',
		props: {
			allowClear: true,
			options: warehouseInfo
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
	}
}

const columns: ColumnsType<Columns> = [
	{
		fixed: 'left',
		width: 60,
		align: 'center',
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
		render: (value, record) => {
			const { orderDeliveryInfoId } = record
			const url = '/order-management/delivery/look'
			return (
				<Template path={url} fillers={value}>
					<Link to={`${ADMIN_BASE_PATH}${url}`} state={{ id: orderDeliveryInfoId, path: url.replace(/\/[^\/]*$/, '') }}>
						{value}
					</Link>
				</Template>
			)
		}
	},
	{
		fixed: 'left',
		width: 180,
		title: '订单号',
		dataIndex: 'orderInfoCode',
		render: (value, record) => {
			const { orderInfoId } = record
			const url = '/order-management/order/detail'
			return (
				<Template path={url} fillers={value}>
					<Link to={`${ADMIN_BASE_PATH}${url}`} state={{ businessKey: orderInfoId, path: url.replace(/\/[^\/]*$/, '') }}>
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
				<Template path="/order-management/monthly/plan/detail" fillers={value || '--'}>
					<Template open={!!orderMonthPlanId} fillers={value || '--'}>
						<Link to={toAdminPath('/order-management/monthly/plan/detail')}
							state={{ businessKey: orderMonthPlanId }}
						>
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
		width: 120,
		title: '发货单状态',
		dataIndex: 'deliveryStatus',
		render: value => {
			return (
				<span style={{ fontWeight: 'bold', color: orderDeliveryStatusColorMapping[value] }}>
					{dict.order_delivery_status?.[value]}
				</span>
			)
		}
	},
	{
		title: '发货单行号',
		dataIndex: 'orderDeliveryInfoDetailCode'
	},
	// {
	// 	width: 120,
	// 	title: '开单类型',
	// 	dataIndex: 'billingTypeName',
	// 	render: value => {
	// 		return value || '--'
	// 	}
	// },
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
			return (
				<span style={{ fontWeight: 'bold', color: orderDeliveryDetailStatusColorMapping[value] }}>
					{dict.order_delivery_plan_item_status?.[value]}
				</span>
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
		dataIndex: 'consigneeInfo',
		render: (val, record) => {
			return ['3', '6'].includes(val?.deliveryType)
				? `${val.consigneeName}，${val.consigneePhoneNumber}，${val.idCardNumber}，${val.licensePlateNumber}`
				: `【${dict?.order_delivery_method?.[val.deliveryMethod]}】${val.consigneeName}，${
						val.consigneePhoneNumber
				  }，${val.idCardNumber ?? '，'}${val.provinceName}${val.cityName}${val.areaName}${val.townName}****`
		}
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
		title: '排产-批次号',
		width: 120,
		dataIndex: 'batchNum'
	},
	{
		title: '发货-批次号',
		width: 120,
		dataIndex: 'deliveryBatchNum'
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
			return warehouseMap?.[value]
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
		width: 100,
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
	// 	title: '未申请发货数量',
	// 	width: 140,
	// 	dataIndex: 'noRequestedShipmentQty'
	// },

	{
		align: 'right',
		title: '申请发货数量',
		width: 140,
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
		width: 200,
		render: (value, record) => {
			const { priceType } = record ?? {}
			if (priceType) {
				const type =
					priceType?.replace(/\(.*\)/, e => `<br/><span style="font-size: 12px;color: #999;">${e}</span>`) ??
					''
				return <span dangerouslySetInnerHTML={{ __html: type }} />
			}
			return value != 0 ? dict?.commodity_price_type?.[value] : '--'
		}
	},
	{
		align: 'right',
		title: '实际发货数量',
		width: 130,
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
		width: 140,
		title: '销售单号',
		dataIndex: 'saleCode'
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
		dataIndex: 'notificationNum'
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
		width: 150,
		dataIndex: 'applyNoShippedQty'
	},
	{
		align: 'right',
		title: '已排车数量',
		width: 110,
		dataIndex: 'allocatedQty'
	},
	{
		align: 'right',
		title: '已签收数量',
		width: 110,
		dataIndex: 'signedQty'
	}
]

const advanceBillFailColumns: ColumnsType<Partial<AdvanceBillFailColumns>> = [
	{
		width: 70,
		align: 'center',
		title: '序号',
		render: (text, record, index) => index + 1
	},
	{
		title: '发货单明细行号',
		dataIndex: 'code'
	},
	{
		title: '商品编码',
		dataIndex: 'commodityCode'
	},
	{
		title: '错误原因',
		dataIndex: 'errorMsg'
	}
]

export { rootOrgTree, properties, columns, advanceBillFailColumns }
