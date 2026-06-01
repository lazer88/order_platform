import useLocation from '@/hooks/use-location'
import modules from '../index.module.scss'
import { Space, Tabs, Typography } from '@shared/deps/antd'
import { useState, useEffect, useMemo } from '@shared/deps/react'
import { getBtnJurisdiction, getDictInfo, showFileStringByLength } from '@/utils/common'
import { useSetState } from '@shared/deps/ahooks'

import {
	getOrderMianDetail,
	getPaymentRecord,
	getDeliveryInvoiceInfo,
	getDeliveryInfoTrajectory,
	getRefundSupplementInfoByBusinessId
} from '@/api/order-mangement/delivery'
import dayjs from '@shared/deps/dayjs'
import NoData from '@/components/no-data'
import NoPermission from '@/components/no-permission'
import Head from '../components/head'
import Track from '../components/track'
import Progress from '../components/progress'
import OrderInfo from '../components/order-info'
import ScrollBar from 'react-custom-scrollbars'
import { STRUCTURE } from '@/utils/dict.handler'
import TitleBar from '@/components/title-bar'
import ReturnOrderDetails from '../components/return-order-details'
import {
	ReturnOrderType,
	DELIVERY_PERMISSION_URL,
	getPaymentStatusColor,
	supplementStatusColor
} from '../components/const'
import RejectReason from '../components/reject-reason'
import CancelRecord from '../components/cancel-record'
import NoPer from '@/components/no-permission'
import AuthWrapper from '@/components/auth-wrapper'
import Template from '@/components/template'
import CancelRecordV2 from '../components/cancel-record-v2'

const dict = await getDictInfo(
	`order_delivery_status,order_delivery_method,order_type,order_product_line,commodity_price_type,finance_invoice_type,
	order_warehouse_info,order_payment_status,order_payment_type,order_delivery_detail_status,finance_price_application_scene_type,
	order_delivery_type,order_trade_bill_trade_status,order_trade_bill_trade_type,order_trade_bill_scene,order_refund_supplement_status,
	order_refund_supplement_type,order_refund_supplement_sub_status,commodity_attribute`,
	false,
	STRUCTURE.OBJECT_MAP
)

type TpaymentType = {
	tradeBillNo: string
	tradeCreatedTime: string
	accountName: string
	tradeStatus: string
	tradeType: number
	tradeAmount: string
	tradeClosedTime: string
	type: number
	status: number
	scene: number
	businessCode?: string
}
export const detailsInfo = [
	{
		name: '发票类型',
		value: 'invoiceType',
		render: (val: any) => {
			return dict?.finance_invoice_type?.[val?.['invoiceType'] ?? ''] ?? ''
		}
	},
	{ name: '发票抬头', value: 'invoiceTitle' },
	{
		name: '纳税人识别号',
		value: 'taxpayerCode',
		render: (val: any) => {
			return showFileStringByLength(val?.['taxpayerCode'] ?? '', 12)
		}
	},
	{ name: '收票人', value: 'ticketCollector' },
	{ name: '联系电话', value: 'contactPhone' },
	{ name: '收票邮箱', value: 'invoiceEmail' },
	{
		name: '收票地址',
		value: 'orderInvoiceAddress',
		render: (val: any) =>
			`${val?.provinceName ?? ''}${val?.cityName ?? ''}${val?.areaName ?? ''}${val?.detailAddress ?? ''}`
	}
]

enum SCENE_TYPE {
	CONSUME = 1,
	REFUND = 2,
	CANCEL = 3
}

const hasBusinessTitleList = [SCENE_TYPE.REFUND, SCENE_TYPE.CANCEL]

export default function index(props: { listType?: 'secondDelivery' }) {
	const { listType } = props
	const endListType = useMemo(() => {
		return listType === 'secondDelivery' ? listType : 'normalDelivery'
	}, [listType])
	const { state }: { state: any } = useLocation()

	const [detail, setDetail] = useSetState<any>({})
	const [details, setDetails] = useSetState<any>({})
	const [trendData, setTrendData] = useState<any>([])
	const [failMsgOpen, setFailMsgOpen] = useSetState({ open: false, id: 0 })

	const styleObj: { [key: number]: { titleBgColor: string; background: string } } = {
		1: { titleBgColor: '#F1761C', background: '#fef8e9' }, //消费
		2: { titleBgColor: '#F3B617', background: '#fef8e9' }, //冻结
		3: { titleBgColor: '#F03C3C', background: '#feece9' }, //退款
		4: { titleBgColor: '#503FA6', background: '#efedf7' } //解冻
	}

	const oppColumns = [
		{ value: 'tradeBillNo', label: '交易单号:' },
		{ value: 'walletName', label: '交易客户:' },
		{ value: 'accountName', label: '交易账户:' },
		{ value: 'tradeType', label: '交易类型:' },
		{ value: 'tradeCreatedTime', label: '创建时间:' },
		{ value: 'tradeClosedTime', label: '完成时间:' },
		{ value: 'tradeStatus', label: '交易状态:', getColor: getPaymentStatusColor }
	]

	const [detailSingle, setDetailSingle] = useState<TpaymentType[]>([])

	const [detailsInfos, setDetailsInfos] = useState<any>({})
	const [detailModal, setDetailModal] = useSetState<{
		data: Record<string, number | string | null>
		open: boolean
	}>({
		data: {},
		open: false
	})
	const returnOrderColumns: { value: keyof ReturnOrderType; label: string }[] = [
		{ value: 'code', label: '退补单号：' },
		{ value: 'types', label: '类型：' },
		{ value: 'createdTime', label: '创建时间：' },
		{ value: 'completeTime', label: '完成时间：' }
	]

	const [returnOrderList, setReturnOrderList] = useState<ReturnOrderType>()

	const getDetail = async (params: { orderId?: number }) => {
		let res: any = await getOrderMianDetail(params)
		let _res: any = await getPaymentRecord(params.orderId ?? 0)
		setDetails(res.data)
		if (res.code === '00000') {
			const {
				code,
				deliveryStatus,
				isNotNeedToPay,
				deliveryInfoType,
				totalAmount,
				actualPaymentAmount,
				customerName,
				consigneeInfoDTO
			} = res.data ?? {}
			const {
				deliveryMethod,
				consigneeName,
				consigneePhoneNumber,
				detailedAddress,
				licensePlateNumber,
				pickupTime,
				plannedDeliveryTime
			} = consigneeInfoDTO ?? {}
			setDetail({
				...res.data,
				code: code ?? '',
				deliveryStatus: deliveryStatus ?? '',
				totalAmount: isNotNeedToPay === true && deliveryInfoType === 2 ? '--' : totalAmount,
				// totalAmount: res?.data?.hasPriceVisible ? totalAmount === null && deliveryInfoType === 2 ? '--' : totalAmount : totalAmount,
				actualPaymentAmount: actualPaymentAmount ?? '',
				customerName: customerName ?? '',
				deliveryMethod: dict?.order_delivery_method?.[deliveryMethod ?? ''] ?? '',
				// deliveryMethod: '自提',
				consignee: `${consigneeName ?? ''}  ${consigneePhoneNumber ?? ''}`,
				detailedAddress: detailedAddress ?? '',
				// consigneeInfoDTO: `${consigneeName ?? ''} ${idCardNumber ?? ''} ${consigneePhoneNumber ?? ''}`,
				licensePlateNumber: licensePlateNumber ?? '',
				pickupTime: pickupTime ? dayjs(pickupTime).format('YYYY-MM-DD HH:mm') : '',
				plannedDeliveryTime: plannedDeliveryTime ? dayjs(plannedDeliveryTime).format('YYYY-MM-DD') : ''
			})
		}
		setDetailSingle(
			_res.data?.map((item: TpaymentType) => ({
				...item,
				tradeCreatedTime: item?.tradeCreatedTime
					? dayjs(item?.tradeCreatedTime).format('YYYY-MM-DD HH:mm:ss')
					: '--',
				tradeClosedTime: item?.tradeClosedTime
					? dayjs(item?.tradeClosedTime).format('YYYY-MM-DD HH:mm:ss')
					: '--',
				tradeStatus: dict?.order_trade_bill_trade_status[item?.tradeStatus],
				tradeType: dict?.order_trade_bill_trade_type[item?.tradeType],
				type: item?.tradeType,
				status: item?.tradeStatus
			}))
		)
	}

	const itemsTabs = [
		{
			key: '1',
			label: '发货轨迹',
			children: (
				<Track trendData={trendData} getDetail={getDetail} detail={details} listType={props?.listType}></Track>
			)
		},
		{
			key: '2',
			label: '商品明细',
			children: getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/detail`) ? (
				<OrderInfo detail={details} dict={dict} listType={props?.listType}></OrderInfo>
			) : (
				<NoPermission></NoPermission>
			)
		},
		// {
		// 	key: '3',
		// 	label: '发票信息',
		// 	children: getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/invoice`) ? (
		// 		<>
		// 			<Descriptions column={3}>
		// 				{detailsInfo.map((i, index: number) => (
		// 					<Descriptions.Item
		// 						key={index}
		// 						contentStyle={{ color: '#333' }}
		// 						label={
		// 							<div style={{ color: '#9D9D9D', width: '150px', textAlign: 'end' }}>{i.name}</div>
		// 						}
		// 					>
		// 						{i.render ? i.render(detailsInfos) : detailsInfos[i.value] ?? ''}
		// 					</Descriptions.Item>
		// 				))}
		// 			</Descriptions>
		// 		</>
		// 	) : (
		// 		<NoPermission></NoPermission>
		// 	)
		// },
		{
			key: '4',
			label: '交易记录',
			children: getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/record`) ? (
				<>
					{returnOrderList?.id || detailSingle?.length > 0 ? (
						<>
							{returnOrderList?.id && (
								<>
									<TitleBar label="退补单" />
									<div className={modules['return-order']}>
										<div
											className={modules.card}
											onClick={() =>
												setDetailModal({
													data: {
														...returnOrderList,
														hasPriceVisible: detail?.hasPriceVisible
													},
													open: true
												})
											}
										>
											{/* <div className={modules.sign}>退款</div> */}
											<div
												className={modules.head}
												style={{
													background: returnOrderList?.type === 2 ? '#FDEBEB' : '#EDEBF6'
												}}
											>
												<div className={modules['head-value']}>
													<Space>
														<span className={modules.title}>{`${returnOrderList?.type === 2 ? '补' : '退'
															}差金额`}</span>
														<span
															className={modules.status}
															style={{
																background:
																	supplementStatusColor?.[
																	returnOrderList?.status ?? 0
																	]
															}}
														>
															{
																dict.order_refund_supplement_status?.[
																returnOrderList?.status ?? 0
																]
															}
														</span>
													</Space>
													<div>
														<span
															style={{
																color: '#F1761C',
																fontSize: '20px',
																fontWeight: '600'
															}}
														>{`￥${returnOrderList?.amount === ''
																? '--.--'
																: returnOrderList?.amount
															} `}</span>
														<span
															style={{ color: '#333', fontSize: '16px', fontWeight: 500 }}
														>
															元
														</span>
													</div>
												</div>
												<div className={modules.operate}>
													{returnOrderList?.type === 1 && (
														<div
															className={modules.sign}
															style={{ border: '2px solid #503FA6', color: '#503FA6' }}
														>
															退
														</div>
													)}
													{returnOrderList?.type === 2 && (
														<div
															className={modules.sign}
															style={{ border: '2px solid #F03C3C', color: '#F03C3C' }}
														>
															补
														</div>
													)}
												</div>
											</div>
											{returnOrderColumns?.map((j, index) => {
												return (
													<div className={modules.content} key={index}>
														<span className={modules.label}>{j.label}</span>
														<span>{returnOrderList?.[j.value] || '--'}</span>
													</div>
												)
											})}
										</div>
									</div>
								</>
							)}
							<TitleBar label="交易账单" />
							<div className={modules.all}>
								{detailSingle?.map((val, index) => {
									return (
										<div className={modules.order} key={index}>
											<Template open={hasBusinessTitleList.includes(val.scene)}>
												<Typography.Text
													ellipsis={{ tooltip: val.businessCode }}
													className={modules.business}
												>
													{dict?.order_trade_bill_scene[val.scene]}单
													<Template open={!!val.businessCode}>({val.businessCode})</Template>
												</Typography.Text>
											</Template>
											<div
												className={modules.top}
												style={{
													background: `linear-gradient(180deg, ${styleObj?.[val.type]?.background ?? ''
														}, rgba(243,36,23,0.00) 100%)`
												}}
											>
												<div className={modules.title}>
													交易金额
													{/* {val.scene === 2 && (
														<span
															style={{
																background: 'rgb(237, 235, 246)',
																color: '#503FA6',
																border: '1px solid #503FA6',
																fontWeight: 400,
																paddingLeft: '8px',
																paddingRight: '8px',
																// borderRadius: '3px',
																marginLeft: '8px'
															}}
														>
															退补
														</span>
													)} */}
												</div>
												<div className={modules.num}>
													￥ {val?.tradeAmount === '' ? '--.--' : val?.tradeAmount}
													<span style={{ color: '#333', fontSize: '16px', fontWeight: 500 }}>
														元
													</span>
												</div>
												<span
													className={modules.type}
													style={{ backgroundColor: styleObj?.[val?.type]?.titleBgColor }}
												>
													{val?.tradeType ?? ''}
												</span>
											</div>
											<div className={modules.body}>
												{oppColumns?.map(item => (
													<div className={modules.item} key={item.label}>
														<span className={modules.la}>{item.label}</span>
														<span
															className={modules.va}
															style={{
																color: item.getColor
																	? item.getColor[Number(val.status)] ?? '#333333'
																	: '#333333'
															}}
														>
															{val?.[item.value as keyof TpaymentType] ?? '--'}
														</span>
													</div>
												))}
											</div>
										</div>
									)
								})}
							</div>
						</>
					) : (
						<NoData />
					)}
				</>
			) : (
				<NoPermission></NoPermission>
			)
		},
		{
			label: '取消记录',
			key: '8',
			children: (
				<AuthWrapper
					permissionId={`${DELIVERY_PERMISSION_URL?.[endListType]}/cancel-record`}
					fillers={<NoPer />}
				>
					<CancelRecordV2 id={state?.id}></CancelRecordV2>
				</AuthWrapper>
			)
		}
	]

	const [timeEnd, setTimeEnd] = useState(false)
	const getTrendData = async (id: number) => {
		let res: any = await getDeliveryInfoTrajectory({ orderDeliveryInfoId: id })
		setTrendData(res.data)
	}
	useEffect(() => {
		if (state.id) {
			getDetail({ orderId: state?.id })
			// 发票信息
			// getDeliveryInvoiceInfo(state?.id).then(res => {
			// 	setDetailsInfos(res.data)
			// })
			getTrendData(state?.id)
			getRefundSupplementInfoByBusinessId({ deliveryInfoId: state?.id }).then(res => {
				setReturnOrderList({
					...res.data,
					types: dict?.order_refund_supplement_type?.[res.data?.type] ?? '',
					createdTime: res.data?.createdTime
						? dayjs(res.data?.createdTime).format('YYYY-MM-DD HH:mm:ss')
						: '--',
					completeTime: res.data?.completeTime
						? dayjs(res.data?.completeTime).format('YYYY-MM-DD HH:mm:ss')
						: '--'
				})
			})
		}
	}, [timeEnd])
	const openRejectModal = (id: number) => {
		setFailMsgOpen({ open: true, id: id })
	}
	return (
		<div className={modules.details}>
			<Head
				detail={detail}
				setTimeEnd={setTimeEnd}
				dict={dict}
				listType={props?.listType}
				orderType={state?.orderType}
				billingStatus={state?.billingStatus}
				orderDeliveryInfoId={state?.id}
			></Head>
			<div className={modules['details-content']}>
				<div style={{ width: failMsgOpen.open ? 'calc(100% - 400px)' : '100%', transition: '0.3s' }}>
					<ScrollBar className="scroll-bar" style={{ width: '100%', height: '78px' }}>
						<Progress list={detail?.trajectoryDTOList ?? []} openRejectModal={openRejectModal}></Progress>
					</ScrollBar>
					<Tabs defaultActiveKey="1" items={itemsTabs}></Tabs>
				</div>
				<RejectReason
					failMsgOpen={failMsgOpen.open}
					id={failMsgOpen.id}
					onClose={() => setFailMsgOpen({ open: false })}
					list={detail?.trajectoryDTOList}
				/>
			</div>
			<ReturnOrderDetails
				dict={dict}
				hasPriceVisible={detail?.hasPriceVisible}
				open={detailModal.open}
				data={detailModal.data as ReturnOrderType}
				onClose={() => setDetailModal({ open: false })}
			/>
		</div>
	)
}
