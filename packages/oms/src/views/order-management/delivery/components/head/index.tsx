import { downloadFileFromStream, downloadFileFromUrl, getBtnJurisdiction, showStringByLength, toPrice } from '@/utils/common'
import modules from './head.module.scss'
import { useEffect, useMemo, useState } from '@shared/deps/react'
import { Button, Space, Tooltip } from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import Btn from '@/views/second-order-management/second-delivery/components/btn'
import BatchNumModal from './batch-num-modal'
import Template from '@/components/template'
import { DELIVERY_PERMISSION_URL } from '../const'
import { message } from 'antd/lib'
import { downloadDeliveryLetter } from '@/api/order-mangement/delivery'
import dayjs from '@shared/deps/dayjs'

export default function index({
	detail,
	dict,
	approve,
	setTimeEnd,
	listType,
	orderDeliveryInfoId,
	orderType,
	billingStatus
}: {
	detail: any
	dict: any
	approve?: boolean
	setTimeEnd?: Function
	listType?: 'secondDelivery'
	orderDeliveryInfoId?: string | number
	orderType?: number
	billingStatus?: number
}) {
	// 简要信息
	const detailsInfo = [
		{ name: '商品金额(元)', value: 'totalAmount', type: 0 },
		{ name: '实付金额(元)', value: 'actualPaymentAmount', type: 0 },
		{ name: '应付金额(元)', value: 'paymentAmountThisTime', type: 3 },
		{ name: '客户名称', value: 'customerName', type: 0 },
		{ name: '计划发货日期', value: 'plannedDeliveryTime', type: 0 }
		// { name: '配送方式', value: 'deliveryMethod', type: 0 },
		// { name: '收货人信息', value: 'consignee', type: 1 },
		// { name: '车牌号', value: 'licensePlateNumber', type: 2 },
		// { name: '自提时间', value: 'pickupTime', type: 2 }
	]
	// 审批-简要信息
	const detailsInfoApprove = [
		{ name: '创建人', value: 'createdName' },
		{ name: '客户名称', value: 'customerName' },
		{ name: '创建时间', value: 'createdTime' }
	]
	// 状态颜色
	const statusColor = (status: number) => {
		const obj: { [key: number]: string } = {
			23: '#f03c3c', //已驳回
			22: '#f3b617', // 审批中
			24: '#f1761c', //已通过
			84: '#bcbcbc', // 已取消
			80: '#503fa6', // 待发货
			82: '#f1761c', // 已发货
			17: '#45af2e', //已完成
			77: '#503fa6', //待付款
			79: '#f1761c', // 已审核
			81: '#f3b617', // 部分发货
			83: '#f3b617', // 部分签收
			78: '#503fa6', // 待审核
			121: '#f3b617', // 部分付款
			122: '#f1761d', // 已付款
			123: '#503fa6', // 待审批
			163: '#bcbcbc' // 取消处理中
		}
		return obj[status] || '#bcbcbc'
	}
	const [batchNumState, setBatchNumState] = useState(false)
	let time: any = null
	let numberTime = 0
	const [lastTime, setLastTime] = useState('00小时00分00秒')
	const fixTime = (times: number, mytime: string | number) => {
		let lastDate = +new Date(mytime)
		let last = lastDate - times - numberTime * 1000
		// console.log('***** ~ last:', numberTime)
		if (last < 0) {
			clearInterval(time)
			if (lastTime == '00小时00分00秒' && numberTime > 1) {
				setTimeEnd && setTimeEnd(true)
			}
			return
		}
		let tian = last / (24 * 3600 * 1000)
		let yu1 = last % (24 * 3600 * 1000)

		let hours = parseInt((yu1 / (3600 * 1000)).toString())
		let yu2 = yu1 % (3600 * 1000)

		let minutes = parseInt((yu2 / (60 * 1000)).toString())
		let yu3 = yu2 % (60 * 1000)

		let seconds = parseInt((yu3 / 1000).toString())
		setLastTime(
			`${hours >= 0 ? (hours > 9 ? hours : '0' + hours) + '小时' : ''}${minutes >= 0 ? (minutes > 9 ? minutes : '0' + minutes) + '分' : ''
			}${seconds >= 0 ? (seconds > 9 ? seconds : '0' + seconds) : ''}秒 `
		)
	}

	const secondDeliveryBtn = useMemo(() => {
		{
			/* 当发货单关联的订单类型为：ODM订单时，根据以下的发货单状态，待发货|部分发货 展现对应的按钮 */
		}
		return (
			<>
				{listType === 'secondDelivery' && (detail.deliveryStatus === 80 || detail.deliveryStatus === 81) ? ( // TODO
					<Btn listType={listType} orderDeliveryInfoId={orderDeliveryInfoId} detail={detail}></Btn>
				) : (
					<></>
				)}
			</>
		)
	}, [listType, detail])

	const toolExportErpBtn = useMemo(() => {
		// 工程辅材或者专用工具的发货单，且已开单，导出开单数据按钮
		return (
			<>
				{(orderType === 5 || orderType === 6) && billingStatus === 188 ? (
					<Btn orderDeliveryInfoId={orderDeliveryInfoId} detail={detail}></Btn>
				) : (
					<></>
				)}
			</>
		)
	}, [detail, orderDeliveryInfoId])

	useEffect(() => {
		if (detail && detail?.deliveryStatus == 77) {
			fixTime(detail.currentTime, detail.createdTime + detail.orderDeliveryCanalLevelValue * 1000)
			time = setInterval(() => {
				numberTime = numberTime + 1
				fixTime(detail.currentTime, detail.createdTime + detail.orderDeliveryCanalLevelValue * 1000)
			}, 1000)
		}
		return () => {
			clearInterval(time)
		}
	}, [detail])

	const endListType = useMemo(() => {
		return listType === 'secondDelivery' ? listType : 'normalDelivery'
	}, [listType])
	const downDeliveryFile = async () => {
		console.log(detail);
		let { data, headers } = await downloadDeliveryLetter(detail.id)
		console.log(data, headers);

		downloadFileFromStream(
			data,
			headers?.['content-disposition']
				? decodeURIComponent(headers['content-disposition'].split('=')[1])
				: `发货函${dayjs().format('YYYYMMDDHHmmss')}.xls`
		)

		// if (detail?.shippingFile?.ossUrl) {
		// 	downloadFileFromUrl(detail?.shippingFile?.ossUrl, detail?.shippingFile?.name)

		// } else {
		// 	message.warning('暂无发货函文件')
		// }

	}
	return (
		<>
			<div style={{ padding: '0 16px', borderBottom: '1px solid #f0f0f0' }}>
				{approve ? (
					<div>
						<div className={modules.operation}>
							<div>
								<span className={modules.name}>
									{detail.code
										? `发货单号: ${detail.code ?? ''} ${detail.productLine
											? '(' + dict.order_product_line[detail.productLine] + ')'
											: ''
										}`
										: ''}
								</span>
							</div>
						</div>
						<div className={modules.info}>
							<div className={modules.layout}>
								<span className={modules['info-name']}>创建人</span>
								{detail.createdName?.length > 5 ? (
									<Tooltip
										placement={'top'}
										color="#fff"
										styles={{ body: { color: '#333' } }}
										title={detail.createdName}
									>
										<span className={modules.value}>{detail.createdName.slice(0, 5)}...</span>
									</Tooltip>
								) : (
									<span className={modules.value}>{detail.createdName}</span>
								)}
							</div>
							<div className={modules.layout}>
								<span className={modules['info-name']}>客户名称</span>
								{detail.customerName?.length > 12 ? (
									<Tooltip
										placement={'top'}
										color="#fff"
										styles={{ body: { color: '#333' } }}
										title={detail.customerName}
									>
										<span className={modules.value}>{detail.customerName.slice(0, 12)}...</span>
									</Tooltip>
								) : (
									<span className={modules.value}>{detail.customerName}</span>
								)}
							</div>
							<div className={modules.layout}>
								<span className={modules['info-name']}>创建时间</span>
								<span className={modules.value}>{detail.createdTime}</span>
							</div>
							{/* {detailsInfoApprove.map((item, index) => {
								return <div className={item.value === 'createdTime' ? modules.layout : modules.layout} key={index}>
									<span style={{ minWidth: '100px' }} className={modules['info-name']}>{item.name}</span>
									<span style={{ maxWidth: '350px' }} className={modules.value}>
										{detail[item.value]}
									</span>
								</div>
								// 
							})} */}
						</div>
					</div>
				) : (
					<div>
						<div className={modules.operation}>
							<div>
								<span className={modules.name}>
									{detail.code
										? `${dict.order_product_line[detail.productLine] ?? ''}  (${detail.code ?? ''})`
										: ''}
								</span>
								{detail.deliveryStatus && (
									<span
										className={modules.status}
										style={{
											background: statusColor(Number(detail.deliveryStatus)),
											color: '#ffffff'
										}}
									>
										{dict.order_delivery_status[detail.deliveryStatus] ?? ''}
									</span>
								)}
								{detail.deliveryStatus === 77 ? (
									<span className={modules.lastTime}>
										剩余支付时间: <span>{lastTime}</span>
									</span>
								) : null}
							</div>
							{/* 当发货单关联的订单类型为：ODM订单时，根据以下的发货单状态，待发货|部分发货 展现对应的按钮 */}
							<Space>
								{secondDeliveryBtn}
								{toolExportErpBtn}
								{detail?.isShowDownloadDeliveryFileButton && getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/delivery-file-down`) && <Button type="primary" onClick={downDeliveryFile}>下载发货函文件</Button>}

								<Template
									open={
										endListType !== 'secondDelivery' &&
										detail?.deliveryInfoType !== 2 &&
										getBtnJurisdiction(`${DELIVERY_PERMISSION_URL?.[endListType]}/batchnum`) &&
										detail?.statusActionList?.includes('修改批次')
									}
								>
									<Button type="primary" onClick={() => setBatchNumState(true)}>
										修改批次
									</Button>
								</Template>

							</Space>
						</div>
						<div className={modules.info}>
							{detailsInfo.map((item, index) => {
								const colP = (
									<div className={modules.layout} key={index}>
										<span className={modules['info-name']}>{item.name}</span>
										<div style={{ maxWidth: '350px' }} className={modules.value}>
											{item.name.includes('金额') ? (
												<>
													{detail.hasPriceVisible &&
														detail[item.value] &&
														detail[item.value] !== '--' ? (
														<span
															className={modules.span}
															style={
																item.value === 'paymentAmountThisTime'
																	? { color: '#F1761C' }
																	: {}
															}
														>
															￥{toPrice(detail[item.value])}
															<span
																style={{
																	color: '#333333',
																	fontWeight: 'normal',
																	fontSize: '14px'
																}}
															>
																元
															</span>
														</span>
													) : (
														<span className={modules.span}>
															{detail[item.value] !== '--' ? '￥--.--' : '--'}
														</span>
													)}
													{detail.isLastPayNode === false &&
														item.value === 'paymentAmountThisTime' && (
															<div
																style={{
																	color: '#FF0000',
																	marginTop: '-2px',
																	fontSize: '12px',
																	position: 'fixed'
																}}
															>
																<ExclamationCircleOutlined
																	style={{ color: '#FF0000', marginRight: '4px' }}
																/>
																未付金额在后续环节支付
															</div>
														)}
												</>
											) : (
												detail[item.value]
											)}
										</div>
									</div>
								)
								if (detail.deliveryMethod === '自提') {
									if ([0, 2].includes(item.type)) {
										return colP
									}
								} else {
									if ([0, 1].includes(item.type)) {
										return colP
									}
								}
								if (detail.deliveryStatus === 77 && item.type === 3) {
									return colP
								}
							})}
						</div>
					</div>
				)}
			</div>
			<BatchNumModal
				open={batchNumState}
				onClose={() => setBatchNumState(false)}
				deliveryId={orderDeliveryInfoId ?? 0}
			/>
		</>
	)
}
