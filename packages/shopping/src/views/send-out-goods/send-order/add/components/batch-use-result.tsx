import { Modal, Table } from '@shared/deps/antd'
import { FC } from '@shared/deps/react'
import { ICommodityTableItem } from '../interface'

interface IProps {
	open: boolean
	data: ICommodityTableItem[]
	onClose: () => void
}

const BatchUseResult: FC<IProps> = ({ open, data, onClose }) => {
	const columns = [
		{ title: '商品型号', dataIndex: 'commodityModel' },
		{ title: '商品编码', dataIndex: 'commodityCode' },
		{ title: '生产用编码', dataIndex: 'productionCode', render: (text: string) => <>{text ?? '--'}</> },
		{ title: '失败原因', render: () => <>商品没有基准价</> }
	]
	return (
		<Modal
			open={open}
			width={700}
			title="批量操作结果"
			okButtonProps={{ onClick: onClose }}
			cancelButtonProps={{ hidden: true }}
			onCancel={onClose}
		>
			<div style={{ marginBottom: 16 }}>
				<div style={{ fontWeight: 600 }}>使用基准价</div>
				<div>以下商品无法使用基准价</div>
			</div>
			<Table columns={columns} dataSource={data} pagination={false} />
		</Modal>
	)
}

export default BatchUseResult
