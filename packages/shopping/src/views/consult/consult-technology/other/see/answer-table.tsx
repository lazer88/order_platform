import { Table } from '@shared/deps/antd'
import dayjs from '@shared/deps/dayjs'
import { showStringByLength } from '@/utils/common'
import { actionColor } from '../../product-selection/see/config'

type props = {
	tableData: any[]
}

export default function index(props: props) {
	const { tableData } = props
	const columns = [
		{
			title: '序号',
			dataIndex: 'id',
			width: 80,
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		{
			title: '处理人',
			dataIndex: 'processedByName',
			render: (text: string, record: any) => {
				return <span>{`${text}（${record?.processedByOrgPath}）`}</span>
			},
		},
		{
			title: '处理时间',
			dataIndex: 'createdTime',
			render: (_: any, record: any) => (
				<>
					{record?.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '-'}
				</>
			)
		},
		{
			title: '动作',
			dataIndex: 'action',
			render: (text:string) => {
				return <span style={{ color: actionColor?.[text] , fontWeight: 600}}>{text}</span>
			},
		},
		{
			title: '描述',
			dataIndex: 'description',
			render: (text: string, record: any) => showStringByLength(text, 12)
		},

	]
	return (
		<>
			<Table
				columns={columns}
				rowKey={record => record.id}
				dataSource={tableData}
				pagination={false}
			/>
		</>
	)
}
