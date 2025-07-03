import { Button, Modal, Popover, Table } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { ExclamationCircleTwoTone } from '@ant-design/icons'
import { showStringByLength } from '@/utils/common'
import { IFailTableItem } from '../interface'

interface Props {
	visible: boolean
	onCancle: () => void
	failData: IFailTableItem[]
	footer: JSX.Element[]
}

const SubmitFail = (props: Props) => {
	const { visible, failData, footer, onCancle } = props
	const columns: ColumnsType<IFailTableItem> = [
		{
			title: '订单号',
			dataIndex: 'orderInfoCode'
		},
		{
			title: '型号',
			dataIndex: 'commodityModel'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (text: string) => <>{text ?? '--'}</>
		},
		{
			title: '规格',
			dataIndex: 'displayName',
			render: (text: string, record: IFailTableItem) => {
				const tipValue = record?.commoditySpecifications
					? JSON.parse(record?.commoditySpecifications)
							.map((i: { name: string; value: string }) => {
								return `${i.name}：${i.value}`
							})
							.join('；')
					: ''
				return (
					<>
						{text ? (
							<Popover
								content={
									<div>
										<div style={{ borderBottom: '1px solid #ecebf0' }}>{record?.displayName}</div>
										<div>{tipValue}</div>
									</div>
								}
								placement="topLeft"
							>
								{text?.length > 12 ? `${text.slice(0, 12)}...` : text}
							</Popover>
						) : (
							'--'
						)}
					</>
				)
			}
		},
		{
			title: '原因',
			dataIndex: 'tooltip'
		}
	]

	return (
		<Modal title="操作失败" open={visible} width={850} onCancel={onCancle} footer={footer}>
			<div style={{ marginBottom: '8px', fontWeight: 600, fontSize: '16px', marginLeft: '20px' }}>提交发货单</div>
			<div style={{ marginBottom: '8px', marginLeft: '20px' }}>以下商品无法提交</div>
			<div style={{ marginBottom: '8px', color: '#FF5F67' }}>
				<ExclamationCircleTwoTone twoToneColor="#FF5F67" style={{ marginRight: '7px' }} />
				操作失败，请检查！
			</div>
			<Table columns={columns} dataSource={failData} pagination={false}></Table>
		</Modal>
	)
}

export default SubmitFail
