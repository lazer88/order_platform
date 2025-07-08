import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import DictHandler from '@/utils/dict.handler'
import { ColumnsType } from '@shared/deps/antd'
import { ColumnHandler, Columns } from './interface'
import { Popover, Typography } from '@shared/deps/antd'

const order_warehouse_info = await DictHandler('order_warehouse_info')

const orderWarehouseInfo = order_warehouse_info?.map(col => ({
	value: col.value,
	label: `${col.value}-${col.label}`
}))

const orderWarehouseObject = orderWarehouseInfo?.reduce<Record<string, string>>((object, col) => {
	object[col.value ?? ''] = col.label
	return object
}, {})

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	column: 4,
	labelCol: 6,
	fieldCol: 18,
	properties: {
		commodityCode: {
			type: 'string',
			title: '物料编码',
			placeholder: '请输入物料编码',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 32
			}
		},
		commodityModel: {
			type: 'string',
			title: '商品型号',
			placeholder: '请输入商品型号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 32
			}
		},
		batch: {
			type: 'string',
			title: '批次号',
			placeholder: '请输入批次号',
			rules: CN_BOOLEAN,
			props: {
				allowClear: true,
				maxLength: 8
			}
		},
		financeWarehouseCodes: {
			type: 'string',
			title: '商用基地',
			placeholder: '请输入商用基地',
			widget: 'select',
			props: {
				allowClear: true,
				mode: 'multiple',
				options: orderWarehouseInfo,
				maxTagCount: 1
			}
		},
		searchBtn: {
			type: 'html',
			widget: 'searchBtn',
			span: 24,
			fieldCol: 24
		}
	}
}

// 分页默认配置
const pagination = { page: 1, size: 20 }

const columns: ColumnHandler = config => {
	const { onOpenScheduledQuantityInfo } = config
	return [
		{
			width: 80,
			fixed: 'left',
			title: '序号',
			dataIndex: 'index',
			render: (value, record, index) => {
				return index + 1
			}
		},
		{
			title: '账仓编码',
			dataIndex: 'financeWarehouseCode',
			render: value => {
				return orderWarehouseObject?.[value] ?? value
			}
		},
		{
			title: '货主编码',
			dataIndex: 'ownerBaanCode',
			ellipsis: {
				showTitle: true
			},
			render: (value, record) => {
				const content = `${value ?? ''}-${record.ownerName ?? ''}`
				return (
					<Popover content={content} placement="topLeft">
						{content}
					</Popover>
				)
			}
		},
		{
			title: '型号',
			dataIndex: 'commodityModel',
			ellipsis: {
				showTitle: true
			},
			render: value => {
				return (
					<Popover content={value} placement="topLeft">
						{value}
					</Popover>
				)
			}
		},
		{
			title: '成品码',
			dataIndex: 'commodityCode'
		},
		{
			title: '批次号',
			dataIndex: 'batch',
			render: value => {
				return value || '--'
			}
		},
		// {
		// 	title: '订单占用库存',
		// 	dataIndex: 'orderOccupancyQuantity',
		// 	align: 'right'
		// },
		{
			title: '可销售库存',
			dataIndex: 'sellableStockQuantity',
			align: 'right'
		},
		{
			title: '良品库存',
			dataIndex: 'financeQuantity',
			align: 'right'
		},
		{
			title: '在途库存',
			dataIndex: 'transferQuantity',
			align: 'right'
		},
		{
			title: '锁定库存',
			dataIndex: 'assignedQuantity',
			align: 'right'
		},
		{
			title: '待处理库存',
			dataIndex: 'waitProcessQuantity',
			align: 'right'
		},
		{
			title: '排产数量',
			dataIndex: 'totalScheduledQuantity',
			align: 'right',
			render: (value, record) => {
				return <Typography.Link onClick={() => onOpenScheduledQuantityInfo(record)}>{value}</Typography.Link>
			}
		}
	]
}

const scheduledQuantityColumns: ColumnsType<Columns> = [
	{
		align: 'right',
		title: '当天生产',
		dataIndex: 'dailyProduction'
	},
	{
		align: 'right',
		title: '次日生产',
		dataIndex: 'nextDayProduction'
	},
	{
		align: 'right',
		title: '三天生产',
		dataIndex: 'threeDayProduction'
	},
	{
		align: 'right',
		title: '七天生产',
		dataIndex: 'sevenDayProduction'
	}
]

export { schema, pagination, columns, scheduledQuantityColumns }
