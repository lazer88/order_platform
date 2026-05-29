import { SchemaBase } from '@/components/form-render'
import { CN_BOOLEAN, ADMIN_BASE_PATH } from '@/const'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { Space, Tag, Typography } from '@shared/deps/antd'
import { Link } from 'react-router-dom'
import { DELIVERY_METHOD, DELIVERY_TYPE_LIST, dict, ORDER_WAREHOUSE_INFO } from './view/config'
import dayjs from '@shared/deps/dayjs'
import Template from '@/components/template'
import { getProgressKeyOfConfig } from '@/utils/common'
import Actions from './actions'
import _ from 'lodash'

const { map } = dict ?? {}

enum STATUS_TYPE {
	WARNING = 'warning',
	DANGER = 'danger',
	SUCCESS = 'success',
	SECONDARY = 'secondary'
}

const STATUS_TYPE_MAP: [STATUS_TYPE, number[]][] = [
	[STATUS_TYPE.WARNING, [0, 2, 4, 7, 10]],
	[STATUS_TYPE.DANGER, [3, 5, 6, 9]],
	[STATUS_TYPE.SUCCESS, [11, 13]],
	[STATUS_TYPE.SECONDARY, [12]]
]

const { LESS_THAN_TRUCKLOAD } = DELIVERY_METHOD

const PROGRESS_KEY_OR_CONFIG_LIST = await getProgressKeyOfConfig('order_delivery_info_domestic_ship_update')

const properties: Record<string, SchemaBase> = {
	applyCodeAllLike: {
		type: 'string',
		title: '申请单号',
		placeholder: '请输入申请单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	orderDeliveryInfoCodeLike: {
		type: 'string',
		title: '发货单号',
		placeholder: '请输入发货单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	rootOrgNameLike: {
		type: 'string',
		title: '销售公司',
		placeholder: '请输入销售公司名称',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 255
		}
	},
	financeStatus: {
		type: 'string',
		title: '财务状态',
		placeholder: '请选择财务状态',
		widget: 'select',
		props: {
			allowClear: true,
			options: map.order_delivery_info_redevelopment_finance_status
		}
	},
	deliveryMethod: {
		type: 'string',
		title: '配送方式',
		placeholder: '请选择配送方式',
		widget: 'select',
		props: {
			allowClear: true,
			options: map?.order_delivery_method?.filter(item => item.value !== LESS_THAN_TRUCKLOAD)
		}
	},
	deliveryType: {
		type: 'string',
		title: '配送类型',
		placeholder: '请选择配送类型',
		widget: 'select',
		props: {
			allowClear: true,
			options: DELIVERY_TYPE_LIST
		}
	},
	warehouseCode: {
		type: 'string',
		title: '发货基地',
		placeholder: '请选择发货基地',
		widget: 'select',
		props: {
			allowClear: true,
			options: ORDER_WAREHOUSE_INFO
		}
	},
	orderDeliveryPlanItemCodeLike: {
		type: 'string',
		title: '发货计划明细行号',
		placeholder: '请输入发货计划明细行号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	omsOrderItemCodeAllLike: {
		type: 'string',
		title: 'OMS订单行号',
		placeholder: '请输入OMS订单行号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	erpOrderCodeAllLike: {
		type: 'string',
		title: '销售单号',
		placeholder: '请输入销售单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	orderInfoCodeLike: {
		type: 'string',
		title: '订单号',
		placeholder: '请输入订单号',
		rules: CN_BOOLEAN,
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	payPriceDifference: {
		type: 'number',
		title: '是否补差',
		placeholder: '请选择是否补差',
		widget: 'select',
		props: {
			allowClear: true,
			options: [
				{ label: '是', value: 1 },
				{ label: '否', value: 0 }
			]
		}
	},
	status: {
		type: 'string',
		title: '状态',
		placeholder: '请选择发货单状态',
		widget: 'select',
		props: {
			allowClear: true,
			options: map.order_delivery_info_redevelopment_status
		}
	},
	progressName: {
		type: 'string',
		title: '审批进度',
		placeholder: '请选择审批进度',
		widget: 'select',
		disabled: !PROGRESS_KEY_OR_CONFIG_LIST?.length,
		enum: PROGRESS_KEY_OR_CONFIG_LIST,
		enumNames: PROGRESS_KEY_OR_CONFIG_LIST,
		props: {
			allowClear: true
		}
	},
	createdTime: {
		type: 'array',
		title: '创建时间',
		widget: 'dateRangePlus',
		props: {
			cycle: 6,
			cycleUnit: 'month'
		}
	}
}

const columns: (config: Partial<{ onProgress: (id?: string) => void }>) => ColumnsType<Columns> = config => [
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
		title: '操作',
		dataIndex: '',
		render: (_, record) => {
			return <Actions {...record} onProgress={config.onProgress} />
		}
	},
	{
		fixed: 'left',
		width: 210,
		title: '申请单号',
		dataIndex: 'applyCode',
		render: value => {
			return (
				<Template open={value} fillers={'--'}>
					<Typography.Link copyable>{value}</Typography.Link>
				</Template>
			)
		}
	},
	{
		width: 170,
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCodeAndIdMap',
		render: (value: Record<string, string>) => {
			const url = `/order-management/delivery/look`
			const list = Object.keys(value ?? {})
			const content = list.length ? list.map((key, index) => <div key={index}>{key}</div>) : '--'
			const linkContent = list?.map((key, index) => {
				return (
					<Link to={ADMIN_BASE_PATH + url} state={{ id: value[key] }} key={index}>
						{key}
					</Link>
				)
			})

			return (
				<Template path={url} fillers={content}>
					<Space direction="vertical" size={0}>
						{linkContent}
					</Space>
				</Template>
			)
		}
	},
	{
		width: 170,
		title: '订单单号',
		dataIndex: 'orderRedevelopmentOrderInfoPageDTOList',
		render: (value: Partial<{ orderInfoCode: string; orderInfoId: number }>[] = []) => {
			const url = `/order-management/order/detail`
			const list = _.uniqBy(value, 'orderInfoId')
			const content = list.length ? list.map((item, index) => <div key={index}>{item.orderInfoCode}</div>) : '--'
			const linkContent = list?.map((item, index) => {
				const { orderInfoCode, orderInfoId } = item
				return (
					<Link
						to={`${ADMIN_BASE_PATH}${url}`}
						state={{ businessKey: orderInfoId, status: 2 }}
						style={{ display: 'block' }}
						key={index}
					>
						{orderInfoCode}
					</Link>
				)
			})

			return (
				<Template path={url} fillers={content}>
					{linkContent}
				</Template>
			)
		}
	},
	{
		title: '发货计划明细行号',
		dataIndex: 'orderDeliveryPlanItemCodes',
		render: (value: string[]) => {
			const content = value?.map((item, index) => {
				return <div key={index}>{item}</div>
			})
			return (
				<Template open={!!value?.length} fillers={'--'}>
					{content}
				</Template>
			)
		}
	},
	{
		title: 'OMS订单行号',
		dataIndex: 'omsCodes',
		render: (value: string[]) => {
			const content = value?.map((item, index) => {
				return <div key={index}>{item}</div>
			})
			return (
				<Template open={!!value?.length} fillers={'--'}>
					{content}
				</Template>
			)
		}
	},
	{
		title: '销售单号',
		dataIndex: 'erpCodes',
		render: (value: string[], record) => {
			const { newErpCodes } = record
			const content = value?.map((item, index) => {
				return (
					<Template open={newErpCodes?.includes(item)} fillers={item} key={index}>
						<Typography.Link>{item}</Typography.Link>
					</Template>
				)
			})
			return (
				<Template open={!!value?.length} fillers={'--'}>
					<Space direction="vertical" size={0}>
						{content}
					</Space>
				</Template>
			)
		}
	},
	{
		title: '状态',
		dataIndex: 'status',
		render: (value, record) => {
			const { taskName } = record ?? {}
			const [type] = STATUS_TYPE_MAP.find(([, list]) => list.includes(value)) ?? []
			const text = dict.order_delivery_info_redevelopment_status?.[value]
			return (
				<Space direction="vertical" size={0}>
					<Typography.Link type={type} strong>
						{text}
					</Typography.Link>
					<Template open={!!taskName}>
						<Typography.Text type="secondary">({taskName})</Typography.Text>
					</Template>
				</Space>
			)
		}
	},
	{
		title: '审批进度',
		dataIndex: 'approvalProgress',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '财务状态',
		dataIndex: 'financeStatus',
		render: value => {
			return dict.order_delivery_info_redevelopment_finance_status?.[value] ?? '--'
		}
	},
	{
		title: '是否补差',
		dataIndex: 'payPriceDifference',
		render: value => {
			return value ? '是' : '否'
		}
	},
	{
		title: '发货基地',
		dataIndex: 'warehouseCode',
		render: value => {
			return dict.order_warehouse_info?.[value] ?? '--'
		}
	},
	{
		title: '配送类型',
		dataIndex: 'deliveryType',
		render: value => {
			const text: string | undefined = dict?.order_delivery_type?.[value]
			return text ? <Tag color="processing">{text}</Tag> : '--'
		}
	},
	{
		title: '配送方式',
		dataIndex: 'deliveryMethod',
		render: value => {
			return dict?.order_delivery_method?.[value]
		}
	},
	{
		title: '销售公司',
		dataIndex: 'rootOrgName',
		render: value => {
			return value || '--'
		}
	},
	{
		title: '创建人',
		dataIndex: 'createdName',
		render: value => {
			return value || '--'
		}
	},
	{
		width: 180,
		title: '创建时间',
		dataIndex: 'createdTime',
		render: value => dayjs(value).format('YYYY-MM-DD HH:mm:ss')
	}
]

export { STATUS_TYPE_MAP, properties, columns }
