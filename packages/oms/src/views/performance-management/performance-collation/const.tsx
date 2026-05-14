import { Button, Popover, Space, Typography } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { showStringByLength, toPrice } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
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
		priceApplyTime: {
			title: '价格申请时间',
			type: 'array',
			placeholder: '请选择',
			widget: 'dateRangePlus',
			// defaultValue: defaultValue?.orderTime,
			props: {
				cycle: 12,
				cycleUnit: 'month'
			}
		},
		priceNo: {
			title: '价格编号',
			type: 'string',
			max: 100,
			placeholder: '请输入价格编号'
		},
		sence: {
			title: '场景类型',
			type: 'number',
			widget: 'select',
			placeholder: '请选择场景类型',
			props: {
				allowClear: true,
				mode: 'multiple',
				maxTagCount: 1,
				options: [
					{ label: '项目价', value: '项目价' },
					{ label: '二类商品', value: '二类商品' }
				]
			}
		},
		status: {
			title: '状态',
			type: 'number',
			widget: 'select',
			placeholder: '请选择状态',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: '是' },
					{ label: '否', value: '否' }
				]
			}
		},
		projectNo: {
			title: '项目编号',
			type: 'string',
			max: 100,
			placeholder: '请输入项目编号'
		},
		projectName: {
			title: '项目名称',
			type: 'string',
			max: 100,
			placeholder: '请输入项目名称'
		},
		priceTotal: {
			title: '工程合同总造价（元）',
			placeholder: '请输入',
			widget: 'NumberRange',
			type: 'array',
			max: 100,
			props: {
				precision: 2,
				min: 0,
				max: 99999999.99
			}
		},
		contractpriceTotal: {
			title: '合同设备总价（元）',
			placeholder: '请输入',
			widget: 'NumberRange',
			type: 'array',
			max: 100,
			props: {
				precision: 2,
				min: 0,
				max: 99999999.99
			}
		},
		conractInfo: {
			title: '合同信息',
			type: 'number',
			widget: 'select',
			placeholder: '请选择合同信息',
			props: {
				allowClear: true,
				options: [{ label: '是', value: '是' }]
			}
		},
		dalei: {
			title: '产品大类',
			type: 'string',
			max: 100,
			placeholder: '请输入产品大类'
		},
		commodityModelLike: {
			title: '商品型号',
			type: 'string',
			max: 100,
			placeholder: '请输入商品型号'
		},
		conractInfoDownload: {
			title: '合同信息下载情况',
			type: 'number',
			widget: 'select',
			placeholder: '请选择合同信息下载情况',
			props: {
				allowClear: true,
				options: [
					{ label: '已下载', value: '已下载' },
					{ label: '未下载', value: '未下载' }
				]
			}
		},
		look: {
			title: '查阅情况',
			type: 'number',
			widget: 'select',
			placeholder: '请选择查阅情况',
			props: {
				allowClear: true,
				options: [
					{ label: '已查阅', value: '已查阅' },
					{ label: '未查阅', value: '未查阅' }
				]
			}
		},
		hangyeda: {
			title: '行业大类',
			type: 'string',
			max: 100,
			placeholder: '请输入行业大类'
		},
		hangyexiao: {
			title: '行业细分',
			type: 'string',
			max: 100,
			placeholder: '请输入行业细分'
		},
		address: {
			title: '项目地址',
			type: 'string',
			max: 100,
			placeholder: '请输入项目地址'
		}
		// erpTime: {
		// 	title: 'ERP开单日期',
		// 	type: 'array',
		// 	widget: 'dateRange'
		// }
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
			title: '合同甲方',
			dataIndex: 'code',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 140,
			title: '合同单位',
			dataIndex: 'customerName',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 140,
			title: '执行单位',
			dataIndex: 'customerName',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 180,
			title: '价格申请时间',
			dataIndex: 'orderInfoCreatedTime',
			sorter: (a: any, b: any) => a.createdTime - b.createdTime,
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 140,
			title: '价格编号',
			dataIndex: 'commercialAreaLocation'
		},
		{
			width: 140,
			title: '场景类型',
			dataIndex: 'commercialAreaLocation'
		},
		{
			width: 140,
			title: '价格状态',
			dataIndex: 'deliveryStatus',
			render: (text: string) => (
				<span style={{ color: getDeliveryStatusColor(text), fontWeight: 'bold' }}>{text}</span>
			)
		},
		{
			width: 140,
			title: '项目编号',
			dataIndex: 'commercialAreaLocation'
		},
		{
			width: 140,
			title: '项目名称',
			dataIndex: 'customerName',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 190,
			title: '工程合同总造价（元）',
			dataIndex: 'customerName',
			sorter: (a: any, b: any) => a.customerName - b.customerName
		},
		{
			width: 180,
			title: '合同设备总价（元）',
			dataIndex: 'customerName',
			sorter: (a: any, b: any) => a.customerName - b.customerName
		},
		{
			width: 140,
			title: '合同信息',
			dataIndex: 'customerName',
			render: (value: number, record: DataType) => (
				<Space>
					{/* {+record?.releaseQty > +record?.commodityQty && (
						<Button danger size="small" style={{ background: '#fdebed' }}>
							异常
						</Button>
					)}
					{value == null ? '--' : value} */}
				</Space>
			)
		},
		{
			width: 140,
			title: '产品大类',
			dataIndex: 'customerName'
		},
		{
			width: 140,
			title: '商品型号',
			dataIndex: 'commodityModel'
		},
		{
			width: 140,
			title: '行业大类',
			dataIndex: 'customerName'
		},
		{
			width: 140,
			title: '行业细分',
			dataIndex: 'customerName'
		},
		{
			width: 140,
			title: '项目地址',
			dataIndex: 'customerName',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 180,
			title: '合同信息下载情况',
			dataIndex: 'deliveryStatus',
			render: (text: string) => (
				<span style={{ color: getDeliveryStatusColor(text), fontWeight: 'bold' }}>{text}</span>
			)
		},
		{
			width: 180,
			title: '合同信息下载时间',
			dataIndex: 'orderInfoCreatedTime',
			sorter: (a: any, b: any) => a.createdTime - b.createdTime,
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 180,
			title: '合同更新时间',
			dataIndex: 'orderInfoCreatedTime',
			sorter: (a: any, b: any) => a.createdTime - b.createdTime,
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 180,
			title: '查阅情况',
			dataIndex: 'orderInfoCreatedTime',
			sorter: (a: any, b: any) => a.createdTime - b.createdTime,
			render: (text: string) => (
				<span style={{ color: getDeliveryStatusColor(text), fontWeight: 'bold' }}>{text}</span>
			)
		},
		{
			width: 180,
			title: '查阅时间',
			dataIndex: 'orderInfoCreatedTime',
			sorter: (a: any, b: any) => a.createdTime - b.createdTime,
			render: (text: string) => <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
		},
		{
			width: 140,
			title: '备注',
			dataIndex: 'customerName',
			render: text => showStringByLength(text, 12)
		}
	]
	return column
}
