import { useEffect, useState, useRef } from '@shared/deps/react'
import { ReactNode, Key } from '@shared/deps/react'
import { Tooltip, Row, Col, Statistic, Space, Tag } from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import modules from './head.module.scss'
import { getDictInfo, hideNumber, showStringByLength, toPrice } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { STRUCTURE } from '@/utils/dict.handler'
import { getOrderStatusColor } from '@/views/order-management/order/const'

const dict = await getDictInfo(
	'order_status,order_type,order_product_line,order_delivery_method,order_delivery_type',
	false,
	STRUCTURE.OBJECT_MAP
)

interface props {
	headData?: any
	type: number
	onFinish?: Function
	isSecondOrder?: boolean
}
type FormDatasColumns = {
	value: string
	title: string
	span?: number
	render?: (value: any) => ReactNode
}[]
export default function index(props: props) {
	const { headData, isSecondOrder } = props
	const { Countdown } = Statistic

	const baseConf: FormDatasColumns =
		props.type == 1
			? [
					{
						value: 'totalAmount',
						title: '订单金额(元)',
						render: (value: string | null) => {
							return (
								<>
									<span style={{ color: '#503fa6' }}>
										{!headData?.isNeedPay && !isSecondOrder
											? '--'
											: headData?.totalAmount
											? `${toPrice(headData?.totalAmount)}元`
											: '￥--.--'}
									</span>
								</>
							)
						}
					},
					{
						value: 'actualPaymentAmount',
						title: '实付金额(元)',
						render: (value: string | null) => {
							return (
								<>
									<span style={{ color: '#503fa6' }}>
										{headData?.actualPaymentAmount == null
											? '￥--.--'
											: `${toPrice(+headData?.actualPaymentAmount)}元`}
									</span>
								</>
							)
						}
					},
					...(headData?.orderStatus == 77
						? [
								{
									value: 'nowPayableAmount',
									title: '应付金额(元)',
									render: (value: string | null) => {
										return (
											<>
												<span style={{ color: '#503fa6' }}>
													{headData?.nowPayableAmount
														? `${toPrice(+headData?.nowPayableAmount)}元`
														: '￥--.--'}
												</span>
												{!headData?.isLastPayNode && (
													<div style={{ color: '#FF0000', fontSize: '12px' }}>
														<ExclamationCircleOutlined
															style={{ color: '#FF0000', marginRight: '4px' }}
														/>
														未付金额在后续环节支付
													</div>
												)}
											</>
										)
									}
								}
						  ]
						: []),
					// {
					// 	value: 'orderType',
					// 	title: '订单类型',
					// 	type: 'orderType',
					// 	render: (value: string) => {
					// 		return <span style={{ color: '#333333' }}>{dict?.order_type[headData?.orderType]}</span>
					// 	}
					// },
					{
						value: 'customerName',
						title: '客户名称',
						span: 4,
						render: (value: string) => {
							return <span style={{ color: '#333333' }}>{showStringByLength(value + '', 8)}</span>
						}
					},
					{
						value: 'plannedDeliveryTime',
						title: '计划发货日期',
						render: (value: string) => {
							return dayjs(value).format('YYYY-MM-DD')
						}
					},
					...(isSecondOrder
						? [
								{
									value: 'expectedFinishTime',
									title: '预计完工时间',
									render: (value: string) => {
										return <>{value ? dayjs(value).format('YYYY-MM-DD') : '待答复'}</>
									}
								}
						  ]
						: [])
					// ...(headData?.consigneeInfoDTO?.id
					// 	? [
					// 			{
					// 				value: 'deliveryMethod',
					// 				title: '配送方式',
					// 				render: (value: string) => {
					// 					return (
					// 						<span style={{ color: '#333333' }}>
					// 							{dict?.order_delivery_method[headData?.deliveryMethod]}
					// 						</span>
					// 					)
					// 				}
					// 			},
					// 			// 【配送方式】为【干线运输】或【第三方物流】
					// 			...(headData.deliveryMethod == 1 || headData.deliveryMethod == 3
					// 				? [
					// 						{
					// 							value: 'consigneeName',
					// 							title: '收货人信息',
					// 							render: (text: string) => (
					// 								<Space>
					// 									{showStringByLength(headData?.consigneeName + '', 5)}
					// 									{hideNumber(headData?.consigneePhoneNumber + '')}
					// 								</Space>
					// 							)
					// 						},
					// 						{
					// 							value: 'provinceName',
					// 							title: '收货地址',
					// 							span: 6,
					// 							render: (text: string) => (
					// 								<>
					// 									{headData?.provinceName}
					// 									{headData?.cityName}
					// 									{headData?.areaName}
					// 									{headData?.townName}*****
					// 									{headData?.deliveryType && (
					// 										<Tag
					// 											color="#EDEBF6"
					// 											style={{ border: '1px solid #503FA6', marginLeft: 10 }}
					// 										>
					// 											<span style={{ color: '#503FA6' }}>
					// 												{dict?.order_delivery_type[headData?.deliveryType]}
					// 											</span>
					// 										</Tag>
					// 									)}
					// 								</>
					// 							)
					// 						}
					// 				  ]
					// 				: [
					// 						{
					// 							value: 'pickupTime',
					// 							title: '自提时间',
					// 							render: (value: string) => {
					// 								return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
					// 							}
					// 						},
					// 						{
					// 							value: 'createdName',
					// 							title: '自提人信息',
					// 							span: 8,
					// 							render: (value: string) => (
					// 								<Space>
					// 									{showStringByLength(headData?.consigneeName + '', 5)}
					// 									{hideNumber(headData?.idCardNumber + '', 6, 3)}
					// 									{hideNumber(headData?.licensePlateNumber + '', 2, 2)}
					// 									{hideNumber(headData?.consigneePhoneNumber + '')}
					// 								</Space>
					// 							)
					// 						}
					// 				  ])
					// 	  ]
					// 	: [])
			  ]
			: [
					{
						value: 'createdName',
						title: '创建人',
						render: (value: string) => {
							return <span>{showStringByLength(value, 5)}</span>
						}
					},
					{
						value: 'customerName',
						title: '客户名称',
						span: 6,
						render: (value: string) => {
							return <span>{showStringByLength(value, 12)}</span>
						}
					},
					{
						value: 'createdTime',
						title: '创建时间',
						render: (value: string) => {
							return <span>{dayjs(value).format('YYYY-MM-DD')}</span>
						}
					},
					{
						value: 'pickupMerchantName',
						title: '提货商家',
						render: (value: string) => {
							return <span>{showStringByLength(value, 12)}</span>
						}
					},
					{
						value: 'salesCompanyFollowUp',
						title: '销售公司跟进人',
						render: (value: string) => {
							return <span>{showStringByLength(value, 12)}</span>
						}
					}
			  ]

	const formatDiffTime = (end: number, now: number) => {
		return end - now
	}
	return (
		<>
			<div className={modules.header} style={{ width: props.type == 1 ? '100%' : '75%' }}>
				<div className={modules['header-top']}>
					<div className={modules.name}>
						{props.type == 1 ? (
							<>
								<div className={modules.title}>
									<Tooltip
										overlayClassName={'oppty-title'}
										placement={'bottom'}
										title={<span style={{ color: '#333' }}>{headData?.code}</span>}
										color={'#fff'}
									>
										<div className={modules.txt}>
											{dict?.order_product_line[headData?.productLine]}-
											{dict?.order_type[headData?.orderType]} ({headData?.code})
										</div>
									</Tooltip>
								</div>
								<div
									className={modules.status}
									style={{
										backgroundColor: getOrderStatusColor(+headData?.orderStatus)
									}}
								>
									{dict?.order_status[headData?.orderStatus]}
								</div>
								{headData?.orderStatus == 77 && (
									<div className={modules.time}>
										剩余支付时间：
										<Countdown
											valueStyle={{ color: '#F03C3C' }}
											value={
												Date.now() +
												formatDiffTime(headData?.paymentDeadTime, headData?.nowSystemTime)
											}
											format="HH 小时 mm 分 ss 秒"
											onFinish={() => props.onFinish && props.onFinish()}
										/>
									</div>
								)}
							</>
						) : (
							<>
								<div className={modules.title}>
									<div className={modules.txt}>
										订单号：{headData?.code} ({dict?.order_product_line[headData?.productLine]}-
										{dict?.order_type[headData?.orderType]} )
									</div>
								</div>
							</>
						)}
					</div>
				</div>
				<Row className={modules['header-cont']}>
					{baseConf.map(({ value, title, span, render }, index) => {
						return (
							headData[value] && (
								<Col
									span={span || 4}
									key={index}
									className={`${modules.item} ${index == baseConf.length - 1 ? '' : modules.line}`}
								>
									<div className={modules.title}>{title}</div>
									<div className={modules.cont}>
										{headData && (render ? render(headData[value]) : headData[value])}
									</div>
								</Col>
							)
						)
					})}
				</Row>
			</div>
		</>
	)
}
