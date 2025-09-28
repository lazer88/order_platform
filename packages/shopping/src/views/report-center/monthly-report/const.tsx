import { Button, Space } from '@shared/deps/antd'
import { Schema } from '@shared/deps/form-render'
import { toPrice } from '@/utils'
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from '@shared/deps/antd'
import { showStringByLength } from '@/utils/common'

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
	latestDeliveryTime?: string
	notShippedQtySum?: string
	orderedQty?: string
	unorderedQty?: string
}


export const formInputList = (dict: Record<string, any>) => {
	const inputList: Schema = {
		
		planMonth: {
			title: '计划月份',
			type: 'array',
			widget: 'dateRangePlus',
			props: {
				picker: 'month',
				format: 'YYYY-MM'
			}
		},
		codeAllLike: {
			title: '计划单号',
			type: 'string',
			max: 18,
			placeholder: '请输入计划单号'
		},
		commodityModelAllLike: {
			title: '商品型号',
			type: 'string',
			max: 100,
			placeholder: '请输入商品型号'
		},
		commodityCodeAllLike: {
			title: '商品编码',
			type: 'string',
			max: 100,
			placeholder: '请输入商品编码'
		},
		planStatusList: {
			title: '状态',
			type: 'array',
			widget: 'select',
			placeholder: '请选择状态',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: dict?.order_month_plan_status?.filter((item: { label: string }) => ['生效中', '已失效']?.includes(item.label)),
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
			title: '创建时间',
			dataIndex: 'createdTime',
			render: (value: string) => <div>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss'): '--'}</div>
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
			title: '计划数量',
			dataIndex: 'plannedQty',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '已下单数量',
			dataIndex: 'orderedQty',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '未下单数量',
			dataIndex: 'unorderedQty',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '未发数量',
			dataIndex: 'notShippedQtySum',
			render: (value: string) => <>{value == null ? '--' : value}</>
		},
		{
			width: 140,
			title: '最新发货时间',
			dataIndex: 'latestDeliveryTime',
			render: (value: string) => <div>{value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss'): '--'}</div>
		},
	]
	return column
}
