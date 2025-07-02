import { SchemaBase } from '@/components/form-render'
import { ColumnsType } from 'antd/lib/table'
import { ITableData } from './interface'
import { Space, Typography } from 'antd'

export const getSearchSchema = () => {
	const schema: SchemaBase['properties'] = {
		a: {
			type: 'array',
			title: '申请单状态',
			placeholder: '请选择',
			widget: 'multiSelect',
			props: {
				allowClear: true,
				options: []
			}
		},
		b: {
			type: 'string',
			title: '申请单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 25
			}
		},
		c: {
			type: 'string',
			title: '发货单号',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 20
			}
		},
		d: {
			type: 'string',
			title: '创建人',
			placeholder: '请输入',
			widget: 'input',
			props: {
				maxLength: 12
			}
		},
		e: {
			type: 'array',
			title: '创建时间',
			widget: 'dateRangePlus',
			props: {
				cycle: 12,
				cycleUnit: 'month'
			}
		}
	}
	return schema
}

export const getTableColumns = () => {
	const columns: ColumnsType<ITableData> = [
		{
			title: '序号',
			render: (value: string, record: ITableData, index: number) => <>{index + 1}</>
		},
		{
			title: '操作',
			render: () => (
				<Space>
					<Typography.Link>查看</Typography.Link>
					<Typography.Link>审批</Typography.Link>
					<Typography.Link>审批进度</Typography.Link>
				</Space>
			)
		},
		{
			title: '申请单号',
			dataIndex: 'a'
		},
		{
			title: '发货单号',
			dataIndex: 'b'
		},
		{
			title: '申请单状态',
			dataIndex: 'c'
		},
		{
			title: '退款状态',
			dataIndex: 'd'
		},
		{
			title: '客户名称',
			dataIndex: 'e'
		},
		{
			title: '创建人',
			dataIndex: 'f'
		},
		{
			title: '创建时间',
			dataIndex: 'g'
		}
	]
	return columns
}
