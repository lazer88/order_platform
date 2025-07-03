import { Schema } from '@/components/form-render'
import { CN_BOOLEAN } from '@/const'
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { Popover, Typography } from '@shared/deps/antd'
import { dict } from '../../../config'
import Template from '@/components/template'

const { value: WAREHOUSE_CODE_DEFAULT } = dict.map.order_warehouse_info?.find(item => item.value === 'N50') ?? {}

const schema: Schema = {
	type: 'object',
	displayType: 'row',
	column: 4,
	labelCol: 8,
	wrapperCol: 16,
	colon: false,
	properties: {
		orderDeliveryInfoCodeLike: {
			type: 'string',
			title: '发货单号',
			placeholder: '请输入发货单号',
			rules: CN_BOOLEAN,
			props: {
				maxLength: 100
			}
		},
		codeLike: {
			type: 'string',
			title: '发货单明细行号',
			placeholder: '请输入发货单明细行号',
			rules: CN_BOOLEAN,
			props: {
				maxLength: 100
			}
		},
		commodityModelLike: {
			type: 'string',
			title: '商品型号',
			placeholder: '请输入商品型号',
			rules: CN_BOOLEAN,
			props: {
				maxLength: 100
			}
		},
		commodityCodeLike: {
			type: 'string',
			title: '物料编码',
			placeholder: '请输入物料编码',
			rules: CN_BOOLEAN,
			props: {
				maxLength: 100
			}
		},
		warehouseCode: {
			type: 'string',
			title: '发货基地',
			placeholder: '请选择发货基地',
			default: WAREHOUSE_CODE_DEFAULT,
			widget: 'select',
			rules: [{ required: true, message: '请选择发货基地' }],
			props: {
				options: dict.map.order_warehouse_info
			}
		},
		erpOrderCodeLike: {
			type: 'string',
			title: '销售单号',
			placeholder: '请输入销售单号',
			rules: CN_BOOLEAN,
			props: {
				maxLength: 100
			}
		},
		actions: {
			type: 'html',
			widget: 'actions',
			fieldCol: 24,
			span: 12
		}
	}
}

const columns: ColumnsType<Partial<Columns>> = [
	{
		fixed: 'left',
		width: 70,
		align: 'center',
		title: '序号',
		render: (_, __, index) => {
			return index + 1
		}
	},
	{
		fixed: 'left',
		width: 165,
		title: '发货单号',
		dataIndex: 'orderDeliveryInfoCode'
	},
	{
		title: '发货单明细行号',
		dataIndex: 'code'
	},
	{
		width: 100,
		title: '配送类型',
		dataIndex: 'deliveryType',
		render: value => {
			return dict.order_delivery_type?.[value] || '--'
		}
	},
	{
		width: 120,
		title: '发货基地',
		dataIndex: 'warehouseCode',
		render: value => {
			return dict.order_warehouse_info?.[value] || '--'
		}
	},
	{
		title: '销售单号',
		dataIndex: 'erpOrderCodes',
		render: (value: string[], record) => {
			console.log(record)
			return (
				<Template open={!!value?.length} fillers={'--'}>
					{value?.map((item, index) => {
						return <div key={index}>{item}</div>
					})}
				</Template>
			)
		}
	},
	{
		title: '商品型号',
		dataIndex: 'commodityModel',
		render: value => {
			return value || '--'
		}
	},
	{
		width: 136,
		title: '商品编码',
		dataIndex: 'commodityCode'
	},
	{
		width: 100,
		align: 'right',
		title: '商品数量',
		dataIndex: 'commodityQty'
	},
	{
		width: 110,
		align: 'right',
		title: '已下达数量',
		dataIndex: 'releaseQty'
	},
	{
		width: 110,
		align: 'right',
		title: '已发货数量',
		dataIndex: 'shippedQty'
	},
	{
		width: 110,
		align: 'right',
		title: '可改发数量',
		dataIndex: 'canRedevelopmentQty',
		render: (value: number = 0) => {
			return <Typography.Text type={value === 0 ? 'danger' : 'warning'}>{value}</Typography.Text>
		}
	}
]

export { dict, WAREHOUSE_CODE_DEFAULT, schema, columns }
