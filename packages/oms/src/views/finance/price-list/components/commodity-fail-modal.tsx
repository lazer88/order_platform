import { Modal, Button, Table } from '@shared/deps/antd'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { showStringByLength } from '@/utils/common'

interface Props {
	title: string
	tipTitle: string
	tipContext: string
	warnMsg: string
	visible: boolean
	onCancel: Function
	failList: any
	type: 'commodity' | 'customer' //  商品数据问题导致失败，客户数据问题导致失败
}

const CommodityFailModal = (props: Props) => {
	const { title, visible, warnMsg, onCancel, tipTitle, tipContext, failList, type } = props

	const columns = [
		{
			titie: '序号',
			dataIndex: 'index',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		...(failList.some((i: { adjustType: string }) => i.adjustType)
			? [
				{
					title: '调整类型',
					dataIndex: 'adjustType',
					render: (text: string) => <>{showStringByLength(text, 12)}</>
				}
			]
			: []),
		{
			title: '商品类目',
			dataIndex: 'categoryPathName',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '型号',
			dataIndex: 'model',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '商品编码',
			dataIndex: 'code',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		{
			title: '生产用编码',
			dataIndex: 'productCode',
			render: (text: string) => text ?? '--'
		},
		...(failList.some((i: { failReason: string }) => i.failReason)
			? [
				{
					title: '失败原因',
					dataIndex: 'failReason',
					render: (text: string) => <>{showStringByLength(text, 12)}</>
				}
			]
			: []),
		...(failList.some((i: { alreadyExistPriceName: string }) => i.alreadyExistPriceName)
			? [
				{
					title: '已存在价格表',
					dataIndex: 'alreadyExistPriceName',
					render: (text: string) => <>{showStringByLength(text, 12)}</>
				}
			]
			: [])
	]

	const customerColumns = [
		{
			title: '序号',
			dataIndex: 'index',
			render: (text: string, record: any, index: number) => <>{index + 1}</>
		},
		...(failList.some((i: { adjustType: string }) => i.adjustType)
			? [
				{
					title: '调整类型',
					dataIndex: 'adjustType',
					render: (text: string) => <>{showStringByLength(text, 12)}</>
				}
			]
			: []),
		{
			title: '客户名称',
			dataIndex: 'channelOutletsName',
			render: (text: string) => <>{showStringByLength(text, 12)}</>
		},
		...(failList.some((i: { failReason: string }) => i.failReason)
			? [
				{
					title: '失败原因',
					dataIndex: 'failReason',
					render: (text: string) => <>{showStringByLength(text, 12)}</>
				}
			]
			: []),
	]

	const columnsConfig: Record<string, any> = {
		commodity: columns,
		customer: customerColumns
	}
	return (
		<>
			<Modal
				title={title}
				open={visible}
				width={850}
				onCancel={() => onCancel()}
				footer={
					<Button type="primary" onClick={() => onCancel()}>
						确定
					</Button>
				}
			>
				<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px', marginLeft: '20px' }}>
					{tipTitle}
				</div>
				<div style={{ marginBottom: '8px', marginLeft: '20px' }}>{tipContext}</div>
				<div style={{ marginBottom: '8px', color: '#FF5F67' }}>
					<ExclamationCircleTwoTone twoToneColor="#FF5F67" style={{ marginRight: '7px' }} />
					{warnMsg}
				</div>
				<Table columns={columnsConfig[type]} dataSource={failList} pagination={false}></Table>
			</Modal>
		</>
	)
}

export default CommodityFailModal
