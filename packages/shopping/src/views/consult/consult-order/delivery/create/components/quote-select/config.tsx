import { Schema } from '@/components/form-render'
import { TableColumnProps, Typography } from '@shared/deps/antd'
import dayjs from 'dayjs'

export const chooseConList: Schema = {
	codeAllLike: {
		type: 'string',
		title: '价格单号',
		max: 100,
		placeholder: '请输入价格单号',
		props: {
			allowClear: true
		}
	},
	priceCodeAllLike: {
		type: 'string',
		title: '价格编号',
		max: 100,
		placeholder: '请输入合同编码',
		props: {
			allowClear: true
		}
	}
}
export const getColumns: () => TableColumnProps<any>[] = () => {
	return [
		{
			title: '序号',
			render: (_, record, index) => index + 1
		},
		{
			title: '报价单号',
			dataIndex: 'code',
			render: (v, record) => (v ? v : '--')
		},
		{
			title: '价格编号',
			dataIndex: 'priceCode',
			render: v => (v ? v : '--')
		},
		{
			title: '申请时间',
			dataIndex: 'applicationTime',
			sorter: (a: any, b: any) => a.applicationTime - b.applicationTime,
			render: v => {
				return v? dayjs(v).format('YYYY-MM-DD HH:mm:ss'):'--'
			}
		}
	]
}
