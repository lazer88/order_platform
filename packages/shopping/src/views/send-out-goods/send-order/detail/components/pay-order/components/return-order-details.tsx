import { Button, Col, Descriptions, Modal, Row, Space, Table } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import modules from './details.module.scss'
import { ReturnOrderType } from '..'
import { getRefundSupplementDetail } from '@/api/send-out-goods/send-order'
import dayjs from '@shared/deps/dayjs'
import { ObjectMapStructure, getDictDetails } from '@/utils/dict.handler'
import { getReturnOrderStatusColor, returnOrderTypeArr } from '../config'
import { ColumnsType } from '@shared/deps/antd'

interface Props {
	open: boolean
	onClose: () => void
	returnOrderInfo: ReturnOrderType | null
}

interface ICommodity {
	orderInfoCode: string
	orderType: string
	commodityCode: string
	commodityModel: string
	estimatedPrice: string
	officialPrice: string
	priceType: string
	commodityQty: string
}

const dict = await getDictDetails(
	'order_trade_bill_trade_status,order_trade_bill_trade_type,order_trade_bill_scene,order_refund_supplement_status,order_refund_supplement_sub_status,order_refund_supplement_type,finance_wallet_account_type,order_type',
	false,
	ObjectMapStructure
)

const ReturnOrderDetails: React.FC<Props> = ({ open, onClose, returnOrderInfo }) => {
	const [detailsData, setDetailsData] = useState<ICommodity[]>([])

	useEffect(() => {
		if (open && returnOrderInfo?.id) getData()
	}, [open, returnOrderInfo?.id])

	const getData = () => {
		if (returnOrderInfo?.id) {
			getRefundSupplementDetail({ refundSupplementId: returnOrderInfo?.id }).then(({ data }) => {
				console.log(data)
				setDetailsData(data)
			})
		}
	}

	const closeModal = () => {
		onClose()
	}

	const columns: ColumnsType<ICommodity> = [
		{ title: '序号', width: '70px', render: (text: string, record: ICommodity, index: number) => <>{index + 1}</> },
		{ title: '订单号', dataIndex: 'orderInfoCode' },
		{
			title: '订单类型',
			dataIndex: 'orderType',
			width: '130px',
			render: (text: string) => <>{dict?.order_type[text]}</>
		},
		{ title: '商品编码', dataIndex: 'commodityCode' },
		{ title: '商品型号', dataIndex: 'commodityModel' },
		{ title: '生产用编码', dataIndex: 'productionCode', render: text => (text ? text : '--') },
		{
			title: '预估价格(元)',
			dataIndex: 'estimatedPrice',
			align: 'right',
			render: (text: string) => <span style={{ color: '#F1761C' }}>{text}</span>
		},
		{
			title: '正式价格(元)',
			dataIndex: 'officialPrice',
			align: 'right',
			render: (text: string) => <span style={{ color: '#F1761C' }}>{text}</span>
		},
		{ title: '价格类型', dataIndex: 'priceType' },
		{ title: '数量', width: '70px', dataIndex: 'commodityQty' }
	]

	return (
		<Modal
			open={open}
			title={`退补单${returnOrderInfo?.code}`}
			width={1300}
			className={modules.modal}
			onCancel={closeModal}
			footer={
				<Button type="primary" onClick={closeModal}>
					确定
				</Button>
			}
		>
			<div className={modules.head}>
				<div
					className={modules['head-amount']}
					style={{
						background: returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)?.bgColor || ''
					}}
				>
					<div>
						<span
							className={modules.status}
							style={{ backgroundColor: getReturnOrderStatusColor[returnOrderInfo?.status || 37] }}
						>
							{dict?.order_refund_supplement_status[returnOrderInfo?.status || 37]}
						</span>
						<span className={modules.amount}>
							{returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)?.amountName || ''}
						</span>
						<span style={{ color: '#F1761C', fontSize: '20px' }}>
							￥{returnOrderInfo?.amount === '' ? '--.--' : returnOrderInfo?.amount}
						</span>
						<span>元</span>
					</div>
					<div
						className={modules.sign}
						style={{
							border: returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)?.borderColor || '',
							color: returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)?.signColor || ''
						}}
					>
						{returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)?.typeName || ''}
					</div>
				</div>
				<div className={modules['head-info']}>
					<Descriptions column={2}>
						{/* {detailsColumns.map(i => (
							<Descriptions.Item
								label={i.label}
								labelStyle={{ minWidth: '80px', textAlign: 'right', display: 'block' }}
								contentStyle={{ color: i?.color }}
							>
								{returnOrderInfo?.[i.value]
									? i.render
										? i.render(returnOrderInfo?.[i.value])
										: returnOrderInfo?.[i.value]
									: '--'}
							</Descriptions.Item>
						))} */}
						<Descriptions.Item label="创建时间">
							{returnOrderInfo?.createdTime
								? dayjs(returnOrderInfo?.createdTime).format('YYYY-MM-DD HH:mm:ss')
								: '--'}
						</Descriptions.Item>
						<Descriptions.Item label="完成时间">
							{returnOrderInfo?.completeTime
								? dayjs(returnOrderInfo?.completeTime).format('YYYY-MM-DD HH:mm:ss')
								: '--'}
						</Descriptions.Item>
						{returnOrderInfo?.frozenOrThawedDifferenceType !== null && (
							<Descriptions.Item
								label={
									(Number(returnOrderInfo?.frozenOrThawedDifference) ?? 0) > 0
										? '冻结差额'
										: '解冻差额'
								}
							>
								￥
								{returnOrderInfo?.frozenOrThawedDifference === ''
									? '--.--'
									: Math.abs(Number(returnOrderInfo?.frozenOrThawedDifference)) ?? '--'}
							</Descriptions.Item>
						)}
						{returnOrderInfo?.frozenOrThawedDifferenceType !== null && (
							<Descriptions.Item label="状态" styles={{ content: { color: '#503FA6' } }}>
								{dict.order_refund_supplement_sub_status[returnOrderInfo?.subStatus ?? 0] || '--'}
							</Descriptions.Item>
						)}
					</Descriptions>
				</div>
			</div>
			<Table dataSource={detailsData} columns={columns} pagination={false}></Table>
		</Modal>
	)
}

export default ReturnOrderDetails
