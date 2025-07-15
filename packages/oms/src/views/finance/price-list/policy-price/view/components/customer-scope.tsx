import { getPriceScope } from '@/api/finance/price-list'
import { useSetState } from '@shared/deps/ahooks'
import { Table, Typography } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { useEffect } from '@shared/deps/react'

interface Props {
	id: number
	customerScopeConfig: number
	dict: Record<string, any>
}

interface ITableItems {
	channelOutletsId: number
	channelOutletsName: string
	id: number
}

const CustomerScope: React.FC<Props> = props => {
	const { id, customerScopeConfig, dict } = props
	console.log(dict)
	const [tableData, setTableData] = useSetState<{ data: []; loading: boolean }>({ data: [], loading: false })
	const columns: ColumnsType<ITableItems> = [
		{
			title: '序号',
			render: (text: string, record: ITableItems, index: number) => <>{index + 1}</>
		},
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName'
		}
	]

	useEffect(() => {
		if (customerScopeConfig === 2) getData()
	}, [])

	const getData = () => {
		setTableData({ loading: true })
		getPriceScope(id)
			.then((res: any) => {
				console.log(res)
				setTableData({ data: res.data })
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	return (
		<>
			<div style={{ marginBottom: 16 }}>
				<span style={{ color: '#9D9D9D' }}>适用客户：</span>
				<span>{dict.commodity_price_customer_scope_config[customerScopeConfig]}</span>
			</div>
			{customerScopeConfig === 2 && (
				<Table
					columns={columns}
					dataSource={tableData.data}
					loading={tableData.loading}
					pagination={false}
				></Table>
			)}
		</>
	)
}

export default CustomerScope
