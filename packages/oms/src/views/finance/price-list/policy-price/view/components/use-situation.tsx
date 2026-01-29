import { getPolicyUsage } from '@/api/finance/price-list'
import { showStringByLength, toPrice } from '@/utils/common'
import { useResetState, useSetState } from '@shared/deps/ahooks'
import { Table, ColumnsType } from '@shared/deps/antd'
import { useEffect } from '@shared/deps/react'

interface Props {
	id: number
}

interface ITableItems {
	commodityCode: string
	commodityModel: string
	unit: string
	standardPrice: number
	commodityPolicyPercentage: number
	policyPrice: number
	policyNum: string
	applicantChannelOutletsName: string
}

const UseSituation: React.FC<Props> = props => {
	const { id } = props
	const [tableData, setTableData] = useSetState({ data: [], loading: false, total: 0 })

	const columns: ColumnsType<ITableItems> = [
		{
			title: '序号',
			render: (text: string, record: ITableItems, index: number) => <>{index + 1}</>
		},
		{
			title: '型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		},
		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			render: (text: string) => (text === null ? '--' : text)
		},
		{
			title: (
				<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
					<div>政策点位</div>
					<div>（基于基准价）</div>
				</div>
			),
			dataIndex: 'commodityPolicyPercentage',
			align: 'center',
			render: (text: string) => <>{text ? `-${text}%` : '--'}</>
		},
		{
			title: '政策单价(元)',
			dataIndex: 'policyPrice',
			render: (text: string, record: ITableItems) => (
				<>
					{record.standardPrice && record.commodityPolicyPercentage
						? toPrice(record.standardPrice * (1 - record.commodityPolicyPercentage / 100))
						: '--'}
				</>
			)
		},
		{
			title: '客户名称',
			dataIndex: 'applicantName',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '使用数量',
			dataIndex: 'applicationQuantity'
		},
		{
			title: '使用价格单号',
			dataIndex: 'code'
		}
	]

	useEffect(() => {
		getData()
	}, [])

	const getData = () => {
		setTableData({ loading: true })
		getPolicyUsage(id)
			.then((res: any) => {
				if (res.code === '00000') {
					console.log(res)
					setTableData({ data: res.data, loading: false })
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}

	return (
		<>
			<Table dataSource={tableData.data} columns={columns} rowKey="id" pagination={false}></Table>
		</>
	)
}

export default UseSituation
