import { Button, Popover, Space, Typography } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { toPrice } from '@/utils'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { showStringByLength } from '@/utils/common'
import { QuestionCircleOutlined } from '@ant-design/icons'

export interface CateNode {
	id: number
	name: string
	level: number
	parentId: number
	disable: boolean
	children: CateNode[] | []
}
export interface State {
	loading: boolean
	total: number
	download: Partial<{
		id: number
		open: boolean
	}>
	progress: Partial<{
		open: boolean
		id: string
	}>
}
export interface DataType {
	id: number
	code: string
	customerName: string
	commercialAreaLocation: string
	commodityModel: string
	commodityCode: string
	commodityQty: number
	shippedQty: number
	releaseQty: number
	actualPaymentPrice: number
	isEstimatedPrice: string
	refundedSupplemented: string
	approvedUnitPrice: number
	refundAdjustmentPrice: number
	refundAdjustmentAmount: number
	deliveryAmount: number
	applyDeliveryAmount: number
	unit: string
	erpOrderCodeList: number
	orderInfoCode: string
	orderDeliveryInfoCode: string
	deliveryStatus: string
	orderDeliveryInfoDetailCode: string
	orderDeliveryInfoDetailStatus: string
	warehouseCodeList: string
	erpOrderCreatedTimeList: string
	salesOrderType: number
	priceCode: number
	categoryBig: number
	categorySmall: number
	series: number
	priceType: number
	opptyProjectInfoName: number
	orgName: number
	invoiceTotalQty: number
	appliedInvoicesQty: number
	successfullyInvoicesQty: number
	applicableInvoicesQty: number
	invoiceApplyCode: number
	invoiceNo: number
}

export const getDeliveryStatusColor = (status: string) => {
	const obj: { [key: string]: string } = {
		已完成: '#45af2e', //已完成
		待付款: '#503fa6', // 待付款
		待发货: '#503fa6', // 待发货
		部分发货: '#f3b617', // 部分发货
		已发货: '#f1761c', // 已发货
		部分签收: '#f3b617', // 部分签收
		已取消: '#bcbcbc', // 已取消
		部分付款: '#f3b617', // 部分付款
		已付款: '#f1761d', // 已付款
		待审批: '#503fa6', // 待审批
		审批中: '#F3B617', // 审批中
		已驳回: '#f03c3c', //已驳回
		已通过: '#f1761c', //已通过
		取消处理中: '#B0AEB9' // 取消处理中
	}
	return obj[status]
}

export const getDeliveryInfoStatusColor = (status: string) => {
	const obj: { [key: string]: string } = {
		已取消: '#f08b2e', //已取消
		部分发货: '#f3b617', //部分发货
		已发货: '#45af2e', //已发货
		部分签收: '#F3B617', //部分签收
		待寻源: '#503fa6', //待寻源
		已寻源: '#45af2e', //已寻源
		部分排车: '#f3b617', //部分排车
		已排车: '#45af2e', //已排车
		已签收: '#45af2e', //已签收
		已计划: '#45af2e', //已计划
		排车中: '#503fa6' //排车中
	}
	return obj[status]
}

const handeNumber = (num: number) => {
	const obj: { [key: number]: { color: string; type: string } } = {
		0: { color: '#333333', type: '' },
		1: { color: '#F03C3C', type: '+' },
		2: { color: '#45AF2E', type: '-' }
	}
	return num > 0 ? obj[1] : num < 0 ? obj[2] : obj[0]
}
const renderValue = (value: number | null) => {
	if (value == null) return '--'
	const { color, type } = handeNumber(+value) || {}
	const newValue = value < 0 ? value * -1 : value
	return (
		<span style={{ color: color }}>
			{type}
			{toPrice(newValue)}
		</span>
	)
}

export const formInputList = (dict: Record<string, any>, cateOptions: CateNode[]) => {
	const inputList: Schema = {
		customerNameLike: {
			title: '客户名称',
			type: 'string',
			max: 100,
			placeholder: '请输入客户名称'
		},
		commercialAreaLocationLike: {
			title: '地区',
			type: 'string',
			max: 100,
			placeholder: '请输入地区'
		},
		commodityModelLike: {
			title: '商品型号',
			type: 'string',
			max: 100,
			placeholder: '请输入商品型号'
		},
		commodityCodeLike: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		},
		isEstimatedPrice: {
			title: '是否预估价',
			type: 'number',
			widget: 'select',
			placeholder: '请选择是否预估价',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: '是' },
					{ label: '否', value: '否' }
				]
			}
		},
		refundedSupplementedList: {
			title: '是否已退补',
			type: 'number',
			widget: 'select',
			placeholder: '请选择是否已退补',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 1,

				options: [
					{ label: '是', value: '是' },
					{ label: '否', value: '否' },
					{ label: '无需退补', value: '无需退补' }
				]
			}
		},
		erpOrderCodeListLike: {
			title: '销售单号',
			type: 'string',
			max: 100,
			placeholder: '请输入销售单号'
		},
		erpSaleOrderCodeList: {
			title: '销售订单',
			type: 'string',
			max: 100,
			placeholder: '请输入销售订单'
		},
		orderDeliveryInfoCodeLike: {
			title: '发货单号',
			type: 'string',
			max: 100,
			placeholder: '请输入发货单号'
		},
		deliveryStatusList: {
			type: 'string',
			title: '发货单状态',
			widget: 'select',
			placeholder: '请选择发货单状态',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 1,

				optionFilterProp: 'label',
				options: dict.order_delivery_status?.map((i: { label: string }) => ({ ...i, value: i.label }))
			}
		},
		orderDeliveryInfoDetailCodeLike: {
			title: '发货单行号',
			type: 'string',
			placeholder: '请输入发货单行号',
			max: 100
		},
		erpTime: {
			title: 'ERP开单日期',
			type: 'array',
			widget: 'dateRange'
		},
		salesOrderTypeList: {
			title: '销售订单类型',
			type: 'number',
			widget: 'select',
			placeholder: '请选择销售订单类型',
			props: {
				mode: 'multiple',
				maxTagCount: 1,
				allowClear: true,
				options: [
					{ label: 'S05', value: 'S05' },
					{ label: 'S15', value: 'S15' },
					{ label: 'S07', value: 'S07' },
					{ label: 'S17', value: 'S17' },
					{ label: 'S09', value: 'S09' },
					{ label: 'S19', value: 'S19' }
				]
			}
		},
		priceCodeLike: {
			title: '价格编号',
			type: 'string',
			placeholder: '请输入价格编号',
			max: 100
		},
		categoryList: {
			title: '商品类目',
			type: 'array',
			widget: 'cascader',
			cellSpan: 2,
			placeholder: '请选择类目',
			props: {
				multiple: true,
				fieldNames: {
					label: 'name',
					value: 'id',
					children: 'children'
				},
				options: cateOptions,
				style: { width: '100%' },
				showCheckedStrategy: 'SHOW_CHILD',
				maxTagCount: 'responsive',
				displayRender: (label: string[]) => label.join('/')
			}
		},
		priceTypeList: {
			title: '价格类型',
			type: 'number',
			widget: 'select',
			placeholder: '请选择价格类型',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 1,

				optionFilterProp: 'label',
				options: [
					{ label: '项目价申请单', value: '项目价申请单' },
					{ label: '指定价申请单', value: '指定价申请单' },
					{ label: '备货价申请单', value: '备货价申请单' },
					{ label: '二类商品申请单', value: '二类商品申请单' },
					{ label: '基准价', value: '基准价' },
					{ label: '指定价格表', value: '指定价格表' },
					{ label: '返利价格表', value: '返利价格表' },
					{ label: '激励价申请单', value: '激励价申请单' }
				]
			}
		},
		opptyProjectInfoNameLike: {
			title: '项目名称',
			type: 'string',
			max: 100,
			placeholder: '请输入项目名称'
		},
		orgNameLike: {
			title: '业务科室',
			type: 'string',
			max: 100,
			placeholder: '请输入业务科室'
		},
		invoiceApplyCodeLike: {
			title: '开票申请单号',
			type: 'string',
			max: 100,
			placeholder: '请输入开票申请单号'
		},
		invoiceNoLike: {
			title: '发票号码',
			type: 'string',
			max: 100,
			placeholder: '请输入发票号码'
		},
		orderInfoCodeLike: {
			title: '订单号',
			type: 'string',
			max: 100,
			placeholder: '请输入订单号'
		},
		orderCreateTime: {
			title: '订单创建时间',
			type: 'array',
			widget: 'dateRange'
		},
		deliverCreateTime: {
			title: '发货单创建时间',
			type: 'array',
			widget: 'dateRange'
		},
		payTime: {
			title: '支付时间',
			type: 'array',
			widget: 'dateRange'
		},
		actualDeliveryTime: {
			title: '实际发货时间',
			type: 'array',
			widget: 'dateRange'
		},
	}
	return inputList
}

export const getColumns = (dict: Record<string, any>) => {
	const column: ColumnsType<any> = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			fixed: 'left',
			render: (value: string, record: DataType, index: number) => <>{index + 1}</>
		},
		{
			width: 160,
			title: '客户编码/网点代码',
			dataIndex: 'code'
		},
		{
			width: 140,
			title: '客户名称',
			dataIndex: 'customerName',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 140,
			title: '地区',
			dataIndex: 'commercialAreaLocation'
		},
		{
			width: 140,
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			width: 140,
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			width: 140,
			title: '申请发货数量',
			dataIndex: 'commodityQty',
			render: (value: number) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '已发货数量',
			dataIndex: 'shippedQty',
			render: (value: number) => <>{value == null ? '--' : value}</>
		},
		{
			width: 180,
			title: '已下达数量',
			dataIndex: 'releaseQty',
			render: (value: number, record: DataType) => (
				<Space>
					{+record?.releaseQty > +record?.commodityQty && (
						<Button danger size="small" style={{ background: '#fdebed' }}>
							异常
						</Button>
					)}
					{value == null ? '--' : value}
				</Space>
			)
		},
		{
			width: 140,
			title: '商品单价(元)',
			dataIndex: 'actualPaymentPrice',
			align: 'right',
			render: value => <span style={{ color: '#f38b3e' }}>{value == null ? '--' : `￥${toPrice(value)}`}</span>
		},
		{
			width: 140,
			title: '是否预估',
			dataIndex: 'isEstimatedPrice'
		},
		{
			width: 140,
			title: (
				<Space>
					是否已退补
					<Popover content="系统是否执行退补">
						<Typography.Text type="secondary">
							<QuestionCircleOutlined />
						</Typography.Text>
					</Popover>
				</Space>
			),
			dataIndex: 'refundedSupplemented'
		},
		{
			width: 140,
			title: (
				<Space>
					是否需退补
					<Popover content="对比预估价格和批复价格">
						<Typography.Text type="secondary">
							<QuestionCircleOutlined />
						</Typography.Text>
					</Popover>
				</Space>
			),
			dataIndex: 'isNeedRefundedSupplement',
			render: text => text || '--'
		},
		{
			width: 140,
			title: '批复单价(元)',
			dataIndex: 'approvedUnitPrice',
			align: 'right',
			render: value => <span style={{ color: '#f38b3e' }}>{value == null ? '--' : `￥${toPrice(value)}`}</span>
		},
		{
			width: 140,
			title: '退补差价(元)',
			dataIndex: 'refundAdjustmentPrice',
			align: 'right',
			render: value => renderValue(value)
		},
		{
			width: 140,
			title: '退补差额(元)',
			dataIndex: 'refundAdjustmentAmount',
			align: 'right',
			render: value => renderValue(value)
		},
		{
			width: 140,
			title: '交货金额(元)',
			dataIndex: 'deliveryAmount',
			align: 'right',
			render: value => <span style={{ color: '#f38b3e' }}>{value == null ? '--' : `￥${toPrice(value)}`}</span>
		},
		{
			width: 160,
			title: '申请发货金额(元)',
			dataIndex: 'applyDeliveryAmount',
			align: 'right',
			render: value => <span style={{ color: '#f38b3e' }}>{value == null ? '--' : `￥${toPrice(value)}`}</span>
		},
		{
			width: 100,
			title: '单位',
			dataIndex: 'unit'
		},
		{
			width: 140,
			title: '销售单号',
			dataIndex: 'erpOrderCodeList',
			render: (text: string) => text || '--'
		},
		{
			width: 140,
			title: '销售订单',
			dataIndex: 'erpSaleOrderCodeList',
			render: (text: string) => text || '--'
		},
		{
			width: 160,
			title: '订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			width: 180,
			title: '订单创建时间',
			dataIndex: 'orderInfoCreatedTime',
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 160,
			title: '发货单号',
			dataIndex: 'orderDeliveryInfoCode'
		},
		{
			width: 180,
			title: '发货单创建时间',
			dataIndex: 'orderDeliveryInfoCreatedTime',
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 180,
			title: '支付时间',
			dataIndex: 'paymentTime',
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 180,
			title: '实际发货时间',
			dataIndex: 'actualDeliveryTime',
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 140,
			title: '发货单状态',
			dataIndex: 'deliveryStatus',
			render: (text: string) => (
				<span style={{ color: getDeliveryStatusColor(text), fontWeight: 'bold' }}>{text}</span>
			)
		},
		{
			width: 140,
			title: '发货单行号',
			dataIndex: 'orderDeliveryInfoDetailCode'
		},
		{
			width: 140,
			title: '发货单行状态',
			dataIndex: 'orderDeliveryInfoDetailStatus',
			render: (text: string) => (
				<span style={{ color: getDeliveryInfoStatusColor(text), fontWeight: 'bold' }}>{text}</span>
			)
		},
		{
			width: 140,
			title: '发货仓库',
			dataIndex: 'warehouseCodeList'
		},
		{
			width: 180,
			title: 'ERP开单日期',
			dataIndex: 'erpOrderCreatedTimeList',
			render: (text: string) => <>{text ? text : '--'}</>
			// sorter: (a: any, b: any) => {
			// 	const aTime = +new Date(a.erpOrderCreatedTimeList)
			// 	const bTime = +new Date(b.erpOrderCreatedTimeList)
			// 	return aTime - bTime
			// }
		},
		{
			width: 140,
			title: '销售订单类型',
			dataIndex: 'salesOrderType'
		},
		{
			width: 140,
			title: '价格编号',
			dataIndex: 'priceCode',
			render: (text: number) => <>{text ? text : '--'}</>
		},
		{
			width: 140,
			title: '产品大类',
			dataIndex: 'categoryBig'
		},
		{
			width: 140,
			title: '产品小类',
			dataIndex: 'categorySmall'
		},
		{
			width: 140,
			title: '产品系列',
			dataIndex: 'series'
		},
		{
			width: 140,
			title: '价格类型',
			dataIndex: 'priceType'
		},
		{
			width: 140,
			title: '项目名称',
			dataIndex: 'opptyProjectInfoName',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 140,
			title: '业务科室',
			dataIndex: 'orgName'
		},
		{
			width: 140,
			title: '可开票总数',
			dataIndex: 'invoiceTotalQty',
			render: (value: number) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '已申请开票数',
			dataIndex: 'appliedInvoicesQty',
			render: (value: number) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '已成功开票数',
			dataIndex: 'successfullyInvoicesQty',
			render: (value: number) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '可申请开票数',
			dataIndex: 'applicableInvoicesQty',
			render: (value: number) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '开票申请单号',
			dataIndex: 'invoiceApplyCode',
			render: (value: number) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '发票号码',
			dataIndex: 'invoiceNo',
			render: (value: number) => <>{value == null ? '--' : value}</>
		}
	]
	return column
}
