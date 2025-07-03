import { ColumnsType } from '@shared/deps/antd'
import { Columns } from './interface'
import { Popover } from '@shared/deps/antd'

const columns: ColumnsType<Partial<Columns>> = [
	{
		fixed: 'left',
		width: 240,
		title: '纳税人名称',
		dataIndex: 'taxpayerName',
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
		width: 240,
		title: '纳税人识别号',
		dataIndex: 'taxpayerCode'
	},
	{
		title: '地址',
		dataIndex: 'address',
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
		width: 150,
		title: '电话',
		dataIndex: 'phoneNumber'
	},
	{
		title: '开户银行',
		dataIndex: 'accountBank',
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
		width: 180,
		title: '账号',
		dataIndex: 'account'
	}
]

export { columns }
