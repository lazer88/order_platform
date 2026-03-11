import { useEffect } from '@shared/deps/react'
import { Table } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import TitleBar from '@/components/title-bar'
import { showStringByLength } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { getApproveList } from '@/api/order-management/order/approve'

type Data = {
	loading: boolean
	data: any[]
	total: number
}
type props = {
	processKey: string | number
	businessId: string
}

export default function index(props: props) {
	const { processKey, businessId } = props
	const [tableData, setTableData] = useSetState<Data>({
		loading: false,
		data: [],
		total: 0
	})

	useEffect(() => {
		props.processKey && props.businessId && init()
	}, [props])
	const init = () => {
		setTableData({ loading: true })

		getApproveList({ processKey: processKey, businessId })
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000' && data) {
					setTableData({
						data: data
					})
					setTableData({ loading: false })
				}
			})
			.finally(() => {
				setTableData({ loading: false })
			})
	}
	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '处理人',
			dataIndex: 'taskName'
		},
		{
			title: '处理时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>
					{/* {record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'} */}
				</>
			)
		},

		{
			title: '动作',
			dataIndex: 'actionType',
			render: (actionType: number) => (actionType == 1 ? <span>同意</span> : <span>驳回</span>)
		},
		{
			title: '描述',
			dataIndex: 'content',
			render: (text: string, record: any) => showStringByLength(text, 12)
		},

	]
	return (
		<>
			<Table
				columns={columns}
				rowKey={record => record.id}
				dataSource={tableData.data}
				loading={tableData.loading}
				pagination={false}
			/>
		</>
	)
}
