import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'

const columns: ColumnsType<Partial<Columns>> = [
	{
		title: '纳税人名称',
		dataIndex: 'taxpayerName'
	},
	{
		title: '纳税人识别号',
		dataIndex: 'taxpayerCode'
	},
	{
		title: '地址',
		dataIndex: 'address'
	},
	{
		title: '电话',
		dataIndex: 'phoneNumber'
	},
	{
		title: '开户银行',
		dataIndex: 'accountBank'
	},
	{
		title: '账号',
		dataIndex: 'account'
	}
]

export { columns }
