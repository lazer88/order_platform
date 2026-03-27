import { ColumnsType } from '@shared/deps/antd'
import { Schema, SchemaBase } from '@shared/deps/form-render'
interface Columns {
	id: number
	commodityId?: number
	commodityModel?: string
	saleOrderCode?: number
	commodityCode?: string
	customize?: object
}
const tabColumns = (orderType: string, customizeFn: (e: any) => void) => {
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
				return <a onClick={e => customizeFn(record)}>33333</a>
			}
		},
		{
			width: 120,
			dataIndex: 'saleOrderCode',
			title: '网批订单号'
		},
		{
			width: 120,
			dataIndex: 'projectName',
			title: '工程项目名称'
		},
		{
			width: 120,
			dataIndex: 'projectCode',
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

export { tabColumns }
export type { Columns }
