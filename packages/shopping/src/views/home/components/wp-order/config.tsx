import { ColumnsType } from '@shared/deps/antd'
import { Schema, SchemaBase } from '@shared/deps/form-render'
interface Columns {
	id: number
}
const properties: Record<string, SchemaBase> = {
	wpOrderCodeLike: {
		type: 'string',
		title: '网批订单号',
		placeholder: '请输入网批订单号',
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	shoppingNameLike: {
		type: 'string',
		title: '商家名称',
		placeholder: '请输入商家名称',
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	wpProjectName: {
		type: 'string',
		title: '工程项目名称',
		placeholder: '请输入工程项目名称',
		props: {
			allowClear: true,
			maxLength: 20
		}
	},
	wpProjectCodeLike: {
		type: 'string',
		title: '工程单号',
		placeholder: '请输入工程单号',
		props: {
			allowClear: true,
			maxLength: 20
		}
	}
}
const schemaSearch = () => {
	const schema: Schema = {
		type: 'object',
		column: 4,
		labelWidth: 100,
		displayType: 'row',
		colon: false,
		properties: {
			wpOrderCodeLike: {
				type: 'string',
				title: '网批订单号',
				placeholder: '请输入网批订单号',
				props: {
					allowClear: true,
					maxLength: 20
				}
			},
			shoppingNameLike: {
				type: 'string',
				title: '商家名称',
				placeholder: '请输入商家名称',
				props: {
					allowClear: true,
					maxLength: 20
				}
			},
			wpProjectName: {
				type: 'string',
				title: '工程项目名称',
				placeholder: '请输入工程项目名称',
				props: {
					allowClear: true,
					maxLength: 20
				}
			},
			wpProjectCodeLike: {
				type: 'string',
				title: '工程单号',
				placeholder: '请输入工程单号',
				props: {
					allowClear: true,
					maxLength: 20
				}
			},
			search: {
				span: 24,
				type: 'html',
				widget: 'searchBtnPage'
			}
		}
	}
	return schema
}
const tabColumns = (orderType: string) => {
	const columns: ColumnsType<Partial<Columns>> = [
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
			width: 150,
			title: '操作',
			render: record => {
				return <a>33333</a>
			}
		},
		{
			width: 120,
			dataIndex: 'wpOrderCode',
			title: '网批订单号'
		},
		{
			width: 120,
			dataIndex: 'wpProjectName',
			title: '工程项目名称'
		},
		{
			width: 120,
			dataIndex: 'wpProjectCode',
			title: '工程单号'
		},
		{
			width: 120,
			dataIndex: 'wpOrderLineCode',
			title: '网批订单行号'
		},
		{
			width: 120,
			dataIndex: 'model',
			title: '型号'
		},
		{
			width: 120,
			dataIndex: 'displayName',
			title: '商品规格'
		},
		{
			width: 120,
			dataIndex: 'commodityCode',
			title: '商品编码'
		},
		{
			width: 120,
			dataIndex: 'propertyList',
			title: '商品属性'
		},
		{
			width: 120,
			dataIndex: 'customizeProperty',
			title: '定制属性'
		},
		{
			width: 120,
			dataIndex: 'number',
			title: '数量'
		},
		{
			width: 120,
			dataIndex: 'name',
			title: '商品名称'
		},
		{
			width: 120,
			dataIndex: 'createdTime',
			title: '创建时间'
		}
	]
	return columns
}

export { properties, tabColumns, schemaSearch }
export type { Columns }
