import { Button, Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { showStringByLength, toPrice } from '@/utils'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'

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
	applyDeliveryQty?: number
	code?: string
	commodityCode?: string
	commodityModel?: string
	createdTime?: string
	customerName?: string
	noRequestedShipmentQty?: string
	planEdition?: string
	planMonth?: string
	planStatusStr?: string
	plannedQty?: string
	shippedQty?: string
}

// export const getDeliveryStatusColor = (status: string) => {
// 	const obj: { [key: string]: string } = {
// 		已完成: '#45af2e', //已完成
// 		待付款: '#503fa6', // 待付款
// 		待发货: '#503fa6', // 待发货
// 		部分发货: '#f3b617', // 部分发货
// 		已发货: '#f1761c', // 已发货
// 		部分签收: '#f3b617', // 部分签收
// 		已取消: '#bcbcbc', // 已取消
// 		部分付款: '#f3b617', // 部分付款
// 		已付款: '#f1761d', // 已付款
// 		待审批: '#503fa6', // 待审批
// 		审批中: '#F3B617', // 审批中
// 		已驳回: '#f03c3c', //已驳回
// 		已通过: '#f1761c', //已通过
// 		取消处理中: '#B0AEB9' // 取消处理中
// 	}
// 	return obj[status]
// }

// export const getDeliveryInfoStatusColor = (status: string) => {
// 	const obj: { [key: string]: string } = {
// 		已取消: '#f08b2e', //已取消
// 		部分发货: '#f3b617', //部分发货
// 		已发货: '#45af2e', //已发货
// 		部分签收: '#F3B617', //部分签收
// 		待寻源: '#503fa6', //待寻源
// 		已寻源: '#45af2e', //已寻源
// 		部分排车: '#f3b617', //部分排车
// 		已排车: '#45af2e', //已排车
// 		已签收: '#45af2e', //已签收
// 		已计划: '#45af2e', //已计划
// 		排车中: '#503fa6' //排车中
// 	}
// 	return obj[status]
// }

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
		planMonth: {
			title: '计划月份',
			type: 'array',
			widget: 'dateRangePlus',
			props: {
				picker: 'month'
			}
		},
		planStatusList: {
			title: '状态',
			type: 'array',
			widget: 'select',
			placeholder: '请选择状态',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: dict?.order_month_plan_status,
			
			}
		},
		createdTime: {
			title: '创建日期',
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
			width: 140,
			title: '客户名称',
			dataIndex: 'customerName',
			render: text => showStringByLength(text, 12)
		},
		{
			width: 140,
			title: '计划月份',
			dataIndex: 'planMonth'
		},
		{
			width: 140,
			title: '版次',
			dataIndex: 'planEdition'
		},
		{
			width: 140,
			title: '状态',
			dataIndex: 'planStatusStr'
		},
		{
			width: 140,
			title: '计划单号',
			dataIndex: 'code',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '商品型号',
			dataIndex: 'commodityModel',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (value: string) => <div>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss'): '--'}</div>
		},
		{
			width: 140,
			title: '计划数量',
			dataIndex: 'plannedQty',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '申请发货数量',
			dataIndex: 'noRequestedShipmentQty',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '实际发货数量',
			dataIndex: 'shippedQty',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '未申请发货数量',
			dataIndex: 'noRequestedShipmentQty',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		
	]
	return column
}
