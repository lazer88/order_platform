import { SchemaBase } from '@/components/form-render'
import { ColumnsType } from 'antd/lib/table'
import { Popover, Space, Typography } from 'antd'
import { IDeliveryCancelApplyListItem } from '@/interface/send-out-goods/cancel-delivery'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import dayjs from 'dayjs'
import Template from '@/components/template'
import { getBtnJurisdiction } from '@/utils/common'
import { CN_BOOLEAN, ADMIN_BASE_PATH } from '@/const'
import { rootOrgTree } from '@/views/order-management/shipment-tracking/compoents/delivery'
import { Columns } from './interface'
import { Link } from 'react-router-dom'
import { BaseType } from '@shared/deps/antd'
import { ExclamationCircleOutlined, InfoCircleOutlined } from '@ant-design/icons'
import { getOrderStatusColor } from '@/views/order-management/order/const'

const dict = await DictHandler('activiti_approval_status,order_status,order_completion_status', {
	structure: STRUCTURE.OBJECT_MAP
})
console.log(dict)

export const getSearchSchema = () => {
	const schema: SchemaBase['properties'] = {
		codeLike: {
			type: 'string',
			title: '订单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 20
			}
		},
		orderStatus: {
			type: 'string',
			title: '订单状态',
			placeholder: '请选择订单状态',
			widget: 'select',
			props: {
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
		contractCodeLike: {
			type: 'string',
			title: '合同编号',
			placeholder: '请输入合同编号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 128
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
		approvalPassTime: {
			type: 'array',
			title: '审批通过时间',
			placeholder: '请输入审批通过时间',
			widget: 'dateRangePlus',
			props: {
				cycle: 12,
				cycleUnit: 'month'
			}
		}
	}
	return schema
}

export const approvalStatusColor: Record<number, string> = {
	0: '#F3B617', //待审批
	1: '#503FA6', //审批中
	2: '#45AF2E', // 已通过
	3: '#F03C3C' //已驳回
}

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
export const getTableColumns = () => {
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
				const url = '/second-order-management/second-order/detail'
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
			width: 150,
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
			width: 180,
			title: '合同编号',
			dataIndex: 'contractCode',
			render: text => (text ? text : '--')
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
			title: '产品小类',
			dataIndex: 'categorySmall',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 120,
			title: '评审单号',
			dataIndex: 'selectionNum',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 120,
			title: '机外余压',
			dataIndex: 'externalResidualPressure',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 150,
			title: '下单数量',
			dataIndex: 'commodityTotalQty',
			align: 'right'
		},
		{
			width: 150,
			title: '价格类型',
			dataIndex: 'priceType',
			render: value => value || '--'
		},
		{
			width: 150,
			title: '订单行备注',
			dataIndex: 'notes',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 150,
			title: '提货商家',
			dataIndex: 'pickupMerchantName',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 150,
			title: '销售公司跟进人',
			dataIndex: 'salesCompanyFollowUp',
			render: value => {
				return value || '--'
			}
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
			width: 150,
			title: '客户名称',
			dataIndex: 'customerName',
			render: (value, record) => {
				return value ?? '--'
			}
		},
		{
			width: 150,
			title: '所属公司',
			dataIndex: 'rootOrgName',
			render: (value, record) => {
				return value ?? '--'
			}
		},
		{
			width: 150,
			title: '项目编号',
			dataIndex: 'projectCode',
			render: (value, record) => {
				return value ?? '--'
			}
		},
		{
			width: 150,
			title: '项目名称',
			dataIndex: 'projectName',
			render: value => {
				return value || '--'
			}
		},
		{
			width: 150,
			title: '项目执行单位',
			dataIndex: 'executiveSubjectName',
			render: (value, record) => {
				return value ?? '--'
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
			width: 180,
			title: '完工时间',
			dataIndex: 'completionDate',
			render: value => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			width: 180,
			title: '完工状态',
			dataIndex: 'completionStatus',
			render: value => {
				return value ? dict?.order_completion_status?.[value] : '--'
			}
		},
		{
			width: 180,
			title: '设备运达地点',
			dataIndex: 'equipmentDeliveryAddressStr'
		},
		{
			width: 150,
			title: '实发数量',
			dataIndex: 'shippedQty',
			align: 'right'
		},
		{
			width: 150,
			title: '未发数量',
			dataIndex: 'notShippedQtySum',
			align: 'right'
		},
		{
			width: 150,
			title: (
				<div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8 }}>
					未发订单总量
					<Popover content="当前商品（型号+成品码）在订单系统各订单的总未发商品数量" placement="bottom">
						<InfoCircleOutlined />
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
		}
	]
	return columns
}
