import { Schema } from '@/components/form-render'
import { ColumnsType } from '@shared/deps/antd'
import { ICustomerTable } from './interface'

export const searchSchema: Schema = {
	channelOutletsNameAllLike: {
		title: '客户名称',
		type: 'string',
		max: 100,
		cellSpan: 2,
		placeholder: '请输入客户名称'
	}
}

export const columns: ColumnsType<ICustomerTable> = [
	{
		title: '序号',
		render: (text: string, record: ICustomerTable, index: number) => <>{index + 1}</>
	},
	{
		title: '客户名称',
		dataIndex: 'name'
	}
]
