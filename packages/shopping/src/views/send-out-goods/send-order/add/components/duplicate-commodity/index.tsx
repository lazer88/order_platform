import { Alert, Button, Modal, Table } from '@shared/deps/antd'
import { ICommodityTableItem } from '../../interface'

interface IProps {
	open: boolean
	failData: ICommodityTableItem[]
	onClose: () => void
}

const DuplicateCommodity: React.FC<IProps> = ({ failData, open, onClose }) => {
	const columns = [
		{
			title: '订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode'
		}
	]
	return (
		<Modal
			title="操作失败"
			open={open}
			footer={
				<Button type="primary" onClick={onClose}>
					确定
				</Button>
			}
			onCancel={onClose}
		>
			<Alert
				showIcon
				message="同一个发货单的商品不允许存在多个订单中，请调整后提交"
				type="error"
				style={{ marginBottom: '16px' }}
			/>
			<Table columns={columns} dataSource={failData} pagination={false} scroll={{ y: 350 }} />
		</Modal>
	)
}

export default DuplicateCommodity
