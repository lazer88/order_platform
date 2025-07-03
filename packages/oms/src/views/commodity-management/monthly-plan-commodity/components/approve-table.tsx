import { Table } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'

type Data = {
	loading: boolean
	data: any[]
	total: number
}
type props = {
	approveRecord: any[]
	dict: Record<string, any>
}

export default function index(props: props) {
	const { approveRecord, dict } = props

	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '操作时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}</>
			)
		},
		{
			title: '操作人',
			dataIndex: 'operatorName'
		},
		{
			title: '动作',
			dataIndex: 'action',
			render: (action: number) => (
				<span>
					{dict?.commodity_month_plan_model_log_action?.find((i: any) => i.value == action + '')?.label}
				</span>
			)
		}
		// {
		// 	title: '详情',
		// 	dataIndex: 'actionType',
		// 	render: (actionType: number) => (actionType == 1 ? <Typography.Link>审批单</Typography.Link> : '--')
		// }
	]
	return (
		<div style={{ width: '100%' }}>
			<Table columns={columns} rowKey={record => JSON.stringify(record)} dataSource={approveRecord} pagination={false} />
		</div>
	)
}
