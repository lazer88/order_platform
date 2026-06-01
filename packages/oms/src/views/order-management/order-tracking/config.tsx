import { Schema, SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN, ADMIN_BASE_PATH } from '@/const'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import type { ColumnsType, BaseType } from '@shared/deps/antd'
import { Columns } from './interface'
import { Popover, Typography } from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import dayjs from '@shared/deps/dayjs'
import { Link } from 'react-router-dom'
import { rootOrgTree } from '@/views/order-management/shipment-tracking/compoents/delivery'
import _ from '@shared/deps/lodash'
import Template from '@/components/template'
import { getOrderStatusColor } from '../order/const'
import { inputLimitedReg } from '@shared/src/utils/common'

const dict = await DictHandler('order_warehouse_info,order_type,order_status,order_source', {
	structure: STRUCTURE.OBJECT_MAP
})

const properties: Record<string, SchemaBase> = {
	batchLike: {
		type: 'string',
		title: '批次号',
		placeholder: '请输入批次号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 8
		}
	},
	codeLike: {
		type: 'string',
		title: '订单号',
		placeholder: '请输入订单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 15
		}
	},
	orderType: {
		type: 'string',
		title: '订单类型',
		placeholder: '请选择订单类型',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict.map.order_type
		}
	},
	orderStatusList: {
		type: 'array',
		title: '订单状态',
		placeholder: '请选择订单状态',
		widget: 'select',
		props: {
			mode: 'multiple',
			allowClear: true,
			options: dict.map.order_status?.filter(item => item.value !== '92')
		}
	},
	commodityModelLike: {
		type: 'string',
		title: '型号',
		placeholder: '请输入型号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	finishedProductCodeLike: {
		type: 'string',
		title: '成品码',
		placeholder: '请输入成品码',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	productionCodeLike: {
		type: 'string',
		title: '商品规格（生产用编码）',
		placeholder: '请输入商品规格（生产用编码）',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	materialCodeLike: {
		type: 'string',
		title: '排产-物料编码',
		placeholder: '请输入排产-物料编码',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	productionScheduleCodeLike: {
		type: 'string',
		title: '排产-生产用编码',
		placeholder: '请输入排产-生产用编码',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 100
		}
	},
	customerNameLike: {
		type: 'string',
		title: '客户名称',
		placeholder: '请输入客户名称',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 128
		}
	},
	createTime: {
		type: 'array',
		title: '下单时间',
		widget: 'dateRangePlus',
		props: {
			allowClear: true,
			cycle: 3,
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
	projectCodeLike: {
		type: 'string',
		title: '项目编号',
		placeholder: '请输入项目编号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 32
		}
	},
	projectNameLike: {
		type: 'string',
		title: '项目名称',
		placeholder: '请输入项目名称',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 255
		}
	},
	rootOrgId: {
		type: 'string',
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
	pickupMerchantNameLike: {
		type: 'string',
		title: '提货商家',
		placeholder: '请输入提货商家',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 255
		}
	},
	wpOrderCodeLike: {
		type: 'string',
		title: '网批订单号',
		placeholder: '请输入网批订单号',
		rules: [
			{
				// 根据 key 的类型，判断 value 是否符合正则
				validator: (rule, value: string) => {
					return !(value && !/^\d+$/.test(value))
				},
				message: '请输入数字'
			}
		],
		props: {
			allowClear: true,
			maxLength: 17
		}
	},
	wpProjectCodeLike: {
		type: 'string',
		title: '工程单号',
		placeholder: '请输入工程单号',
		rules: [
			{
				// 根据 key 的类型，判断 value 是否符合正则
				validator: (rule, value: string) => {
					return !(value && inputLimitedReg(2).test(value))
				},
				message: '请输入英文数字'
			}
		],
		props: {
			allowClear: true,
			maxLength: 17
		}
	},
	approvalPassTime: {
		type: 'array',
		title: '审批通过时间',
		placeholder: '请输入审批通过时间',
		widget: 'dateRangePlus',
		props: {
			cycle: 12,
			cycleUnit: 'month'
		}
	},
	orderSource: {
		type: 'string',
		title: '订单来源',
		placeholder: '请选择订单来源',
		widget: 'select',
		props: {
			allowClear: true,
			options: dict.map.order_source ?? []
		}
	}
}

// 分页默认配置
const pagination = { page: 1, size: 20 }

const orderInfoLineStatusColorMap: Record<string, BaseType> = {
	17: 'success',
	77: 'warning',
	80: 'secondary',
	81: 'warning',
	82: 'secondary',
	83: 'warning',
	84: 'danger',
	121: 'warning',
	122: 'success',
	126: 'danger',
	128: 'secondary',
	129: 'success',
	163: 'secondary'
}

const wareHousesHandler = () => {
	const columns: ColumnsType<Columns> = [
		{
			width: 70,
			fixed: 'left',
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			width: 180,
			fixed: 'left',
			title: '订单号',
			dataIndex: 'orderInfoCode',
			render: (value, record) => {
				const { orderInfoId } = record
				const url = '/order-management/order/detail'
				return (
					<Template path={url} fillers={value}>
						<Link
							to={`${ADMIN_BASE_PATH}${url}`}
							state={{ businessKey: orderInfoId, path: url.replace(/\/[^\/]*$/, '') }}
						>
							{value}
						</Link>
					</Template>
				)
			}
		},
		{
			title: '订单来源',
			fixed: 'left',
			width: 120,
			dataIndex: 'orderSource',
			render: value => dict.order_source?.[value]
		},
		{
			title: '订单状态',
			dataIndex: 'orderStatus',
			render: value => {
				return (
					<span style={{ color: getOrderStatusColor(+value), fontWeight: 'bold' }}>
						{dict.order_status?.[value]}
					</span>
				)
			}
		},
		{
			width: 180,
			title: '订单行号',
			dataIndex: 'code'
		},
		{
			width: 160,
			title: '订单行状态',
			dataIndex: 'orderInfoLineStatusName',
			render: (value, record) => {
				const { orderInfoLineStatus } = record
				return (
					<Typography.Text type={orderInfoLineStatusColorMap[orderInfoLineStatus]}>
						{value || '--'}
					</Typography.Text>
				)
			}
		},
		{
			width: 120,
			title: '网批订单号',
			dataIndex: 'wpOrderCode',
			render: text => (text ? text : '--')
		},
		{
			width: 120,
			title: '工程单号',
			dataIndex: 'wpProjectCode',
			render: text => (text ? text : '--')
		},
		{
			width: 160,
			title: '型号',
			dataIndex: 'commodityModel',
			render: value => {
				return value ?? '--'
			}
		},
		{
			width: 160,
			title: '成品码',
			dataIndex: 'commodityCode'
		},
		{
			width: 120,
			title: '批次号',
			dataIndex: 'batchNum',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '下单数量',
			dataIndex: 'commodityTotalQty',
			align: 'right'
		},
		{
			title: '订单行备注',
			dataIndex: 'notes',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '提货商家',
			dataIndex: 'pickupMerchantName',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '销售公司跟进人',
			dataIndex: 'salesCompanyFollowUp',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '已取消数量',
			dataIndex: 'canceledQty',
			align: 'right'
		},
		{
			title: '审批通过时间',
			width: 150,
			dataIndex: 'approvalPassTime',
			render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
		},
		{
			width: 180,
			title: '下单时间',
			dataIndex: 'createdTime',
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			width: 180,
			title: '销售要求交货时间',
			dataIndex: 'plannedDeliveryTime',
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '客户名称',
			dataIndex: 'customerName',
			render: (value, record) => {
				return value ?? '--'
			}
		},
		{
			title: '所属公司',
			dataIndex: 'rootOrgName',
			render: (value, record) => {
				return value ?? '--'
			}
		},
		{
			title: '项目编号',
			dataIndex: 'projectCode',
			render: (value, record) => {
				return value ?? '--'
			}
		},
		{
			title: '项目名称',
			dataIndex: 'projectName',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '项目执行单位',
			dataIndex: 'executiveSubjectName',
			render: (value, record) => {
				return value ?? '--'
			}
		},
		{
			title: '产地',
			dataIndex: 'productionPlace',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 180,
			title: '排产时间',
			dataIndex: 'productionScheduleDate',
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '排产-物料编码',
			dataIndex: 'materialCode',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '排产-生产用编码',
			dataIndex: 'productionScheduleCode',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '规格-生产用编码',
			dataIndex: 'productionCode',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '机外余压值',
			dataIndex: 'externalResidualPressure',
			render: value => {
				return value || '--'
			}
		},
		{
			title: '完工数量',
			dataIndex: 'completionQty',
			align: 'right'
		},
		{
			width: 180,
			title: '完工时间',
			dataIndex: 'completionDate',
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '已申请发货数量',
			dataIndex: 'requestedShipmentQty',
			width: 140,
			align: 'right'
		},
		{
			title: '未申请发货数量',
			dataIndex: 'noRequestedShipmentQty',
			width: 140,
			align: 'right'
		},
		{
			title: '实发数量',
			dataIndex: 'shippedQty',
			align: 'right'
		},
		{
			width: 180,
			title: '实发时间',
			dataIndex: 'actualDeliveryTime',
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			title: '未发数量',
			dataIndex: 'notShippedQtySum',
			align: 'right'
		},
		{
			width: 150,
			title: (
				<div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
					未发订单总量
					<Popover content="当前商品（型号+成品码）在订单系统各订单的总未发商品数量" placement="topRight">
						<ExclamationCircleOutlined />
					</Popover>
				</div>
			),
			dataIndex: 'notShippedOrderQtySum',
			align: 'right'
		},
		{
			width: 120,
			align: 'right',
			title: 'ERP未发数量',
			dataIndex: 'erpUnshippedQty',
			render: value => {
				return value ?? '--'
			}
		},
		{
			title: '总库存',
			dataIndex: 'stockAllQuantity',
			align: 'right'
		}
	]
	for (let item of dict.map.order_warehouse_info ?? []) {
		const title = item.label?.replaceAll('基地', '库存')
		columns.push({
			title,
			dataIndex: item.value,
			align: 'right',
			render: (value, record) => {
				const wareHousesMappin = record.wareHouses?.reduce<Record<string, number | undefined>>((map, base) => {
					map[base.warehouseCode ?? ''] = base.erpSellableStockQuantity
					return map
				}, {})
				return wareHousesMappin?.[item.value ?? ''] ?? '--'
			}
		})
	}
	return columns
}

export { properties, pagination, wareHousesHandler }
