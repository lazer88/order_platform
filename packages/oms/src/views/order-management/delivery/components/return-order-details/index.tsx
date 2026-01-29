import { Col, Descriptions, Modal, Row, Space, Table } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import modules from './details.module.scss'
import { ReturnOrderType, getPaymentStatusColor, supplementStatusColor } from '../const'
import { toPrice } from '@/utils/common'
import { getRefundSupplementDetailByRefundSupplementId } from '@/api/order-mangement/delivery'

interface Props {
	dict: any
	hasPriceVisible: boolean
	data: ReturnOrderType
	open: boolean
	onClose: () => void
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

const ReturnOrderDetails: React.FC<Props> = ({ open, onClose, data, dict, hasPriceVisible }) => {
	const [detailsData, setDetailsData] = useState<ICommodity[]>()
	const { frozenOrThawedDifferenceType } = data

	useEffect(() => {
		if (open) getData()
	}, [open])

	const getData = () => {
		getRefundSupplementDetailByRefundSupplementId({ refundSupplementId: data.id }).then(res => {
			setDetailsData(res.data)
		})
	}

	const detailsColumns: {
		label: string
		value: keyof ReturnOrderType
		color?: string
		hidden?: boolean
		render?: Function
	}[] = [
		{
			label: '创建时间',
			value: 'createdTime'
		},
		{
			label: '完成时间',
			value: 'completeTime'
		},
		{
			label: Number(data.frozenOrThawedDifference) < 0 ? '解冻差额' : '冻结差额',
			value: 'frozenOrThawedDifference',
			hidden: frozenOrThawedDifferenceType === null,
			render: () =>
				`￥${
					data?.frozenOrThawedDifference === ''
						? '--.--'
						: Math.abs(Number(data?.frozenOrThawedDifference)) ?? '--'
				}`
		},
		{
			label: '状态',
			value: 'status',
			hidden: frozenOrThawedDifferenceType === null,
			color: getPaymentStatusColor[data?.subStatus],
			render: () => dict?.order_refund_supplement_sub_status?.[data?.subStatus]
		}
	]

	const closeModal = () => {
		onClose()
	}

	const columns = [
		{ title: '序号', render: (text: string, record: ICommodity, index: number) => <>{index + 1}</> },
		{ title: '订单号', dataIndex: 'orderInfoCode' },
		{ title: '订单类型', dataIndex: 'orderType', render: (text: number) => dict.order_type?.[text] ?? '' },
		{ title: '商品编码', dataIndex: 'commodityCode' },
		{ title: '商品型号', dataIndex: 'commodityModel' },

		{
			title: '生产用编码',
			dataIndex: 'productionCode',
			width: 140,
			render: (val: string) => (val ? val : '--')
		},
		{
			title: '预估价格(元)',
			dataIndex: 'estimatedPrice',
			render: (text: number) => (
				<span style={{ color: '#F1761C' }}>{hasPriceVisible ? `￥${toPrice(text)}` : '￥--.--'}</span>
			)
		},
		{
			title: '正式价格(元)',
			dataIndex: 'officialPrice',
			render: (text: number) => (
				<span style={{ color: '#F1761C' }}>{hasPriceVisible ? `￥${toPrice(text)}` : '￥--.--'}</span>
			)
		},
		{
			title: '价格类型',
			dataIndex: 'priceType'
		},
		{ title: '数量', dataIndex: 'commodityQty' }
	]

	return (
		<Modal
			open={open}
			title={`退补单${data?.code ? `（${data?.code}）` : ''}`}
			width={1200}
			className={modules.modal}
			onOk={closeModal}
			onCancel={closeModal}
		>
			<div className={modules.head}>
				<div
					className={modules['head-amount']}
					style={{ backgroundColor: data?.type === 2 ? '#FDEBEB' : '#EDEBF6' }}
				>
					<div>
						<span
							className={modules.status}
							style={{ background: supplementStatusColor[data?.status ?? 0] }}
						>
							{dict.order_refund_supplement_status?.[data?.status ?? 0]}
						</span>
						<span className={modules.amount}>{`${data?.type === 2 ? '补' : '退'}差金额`}</span>
						<span style={{ color: '#F1761C', fontSize: '20px', fontWeight: 'bold' }}>{`￥${
							data?.amount === '' ? '--.--' : data?.amount
						} `}</span>
						<span>元</span>
					</div>
					{data?.type === 1 && (
						<div className={modules.sign} style={{ border: '2px solid #503FA6', color: '#503FA6' }}>
							退
						</div>
					)}
					{data?.type === 2 && (
						<div className={modules.sign} style={{ border: '2px solid #F03C3C', color: '#F03C3C' }}>
							补
						</div>
					)}
				</div>
				<div className={modules['head-info']}>
					<Descriptions column={2}>
						{detailsColumns.map((i, index) =>
							i.hidden ? null : (
								<Descriptions.Item
									key={index}
									label={i.label}
									styles={{
										label: {
											minWidth: '80px',
											textAlign: 'right',
											display: 'block',
											color: '#9D9D9D'
										},
										content: { color: i?.color }
									}}
								>
									{i.render ? i.render() : data?.[i.value]}
								</Descriptions.Item>
							)
						)}
					</Descriptions>
				</div>
			</div>
			<Table dataSource={detailsData} columns={columns} pagination={false}></Table>
		</Modal>
	)
}

export default ReturnOrderDetails
