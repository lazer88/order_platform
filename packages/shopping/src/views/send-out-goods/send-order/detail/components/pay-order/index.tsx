import React, { useImperativeHandle } from '@shared/deps/react'
import { Button, Space, Spin, Dropdown, Typography } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import modules from './order.module.scss'
import { FormDatas, FormDatasColumns } from '@/views/order-center/order/detail/components/common'
import { getBtnJurisdiction, getDictDetails, toPrice } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { getPaymentRecord, getRefundSupplementInfo, supplementPayment } from '@/api/send-out-goods/send-order'
import { useSetState } from '@shared/deps/ahooks'
import NoData from '@/components/no-data'
import { ObjectMapStructure } from '@/utils/dict.handler'
import TitleBar from '@/components/title-bar'
import OverLine from '@/components/overLine'
import ReturnOrderDetails from './components/return-order-details'
import { getPaymentStatusColor, getReturnOrderStatusColor, returnOrderTypeArr } from './config'
import { useSearchParams } from 'react-router-dom'
import Template from '@/components/template'

const dict = await getDictDetails(
	'order_trade_bill_trade_status,order_trade_bill_trade_type,order_trade_bill_scene,order_refund_supplement_status,order_refund_supplement_sub_status,order_refund_supplement_type,finance_wallet_account_type',
	false,
	ObjectMapStructure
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

export type ReturnOrderType = {
	id: number
	status: number
	amount: string
	code: string
	type: number
	createdTime: string
	completeTime: string
	isShowPayButton: boolean
	paymentMethodList: string
	frozenOrThawedDifference: string
	subStatus: string
	frozenOrThawedDifferenceType: number | null
}

enum SCENE_TYPE {
	CONSUME = 1,
	REFUND = 2,
	CANCEL = 3
}

const hasBusinessTitleList = [SCENE_TYPE.REFUND, SCENE_TYPE.CANCEL]

export default function index({ detail, myRef }: { detail: any; myRef: any }) {
	const [list, setList] = useState<TpaymentType[]>([])
	const [returnOrderInfo, setReturnOrderInfo] = useState<ReturnOrderType | null>(null)
	const [detailModal, setDetailModal] = useSetState<{ open: boolean }>({
		open: false
	})
	const [loading, setLoading] = useState(false)
	const styleObj: { [key: number]: { titleBgColor: string; background: string } } = {
		1: { titleBgColor: '#F1761C', background: '#fef8e9' }, //消费
		2: { titleBgColor: '#F3B617', background: '#fef8e9' }, //冻结
		3: { titleBgColor: '#F03C3C', background: '#feece9' }, //退款
		4: { titleBgColor: '#503FA6', background: '#efedf7' } //解冻
	}
	const [search, setSearch] = useSearchParams()

	useEffect(() => {
		;(detail?.id || search.get('id')) && getData()
	}, [])

	const getData = () => {
		console.log(1111)
		getPayRecord()
		getReturnOrderList()
	}
	const getPayRecord = async () => {
		setLoading(true)
		let res: any = await getPaymentRecord(detail?.id || search.get('id'))
		setLoading(false)
		if (res.code === '00000') {
			// setDetailSingle(res.data)
			setList(
				res.data?.map((item: TpaymentType) => ({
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
	}

	//  获取退补单数据
	const getReturnOrderList = () => {
		getRefundSupplementInfo({ deliveryInfoId: detail.id || search.get('id') }).then(({ data }) => {
			console.log(data)
			if (data) setReturnOrderInfo(data)
		})
	}

	// 子组件暴露给父组件的方法
	useImperativeHandle(myRef, () => ({
		getData
	}))

	const oppColumns = [
		{ value: 'tradeBillNo', label: '交易单号:' },
		{ value: 'walletName', label: '交易客户:' },
		{ value: 'accountName', label: '交易账户:' },
		{ value: 'tradeType', label: '交易类型:' },
		{ value: 'tradeCreatedTime', label: '创建时间:' },
		{ value: 'tradeClosedTime', label: '完成时间:' },
		{ value: 'tradeStatus', label: '交易状态:', getColor: getPaymentStatusColor }
	]

	const returnOrderColumns: {
		value: keyof ReturnOrderType
		label: string
		render?: (text: any) => void
	}[] = [
		{ value: 'code', label: '退补单号：' },
		{
			value: 'type',
			label: '类型：',
			render: (text: any) => dict?.order_refund_supplement_type[text]
		},
		{
			value: 'createdTime',
			label: '创建时间：',
			render: (text: any) => dayjs(text).format('YYYY-MM-DD HH:mm:ss')
		},
		{
			value: 'completeTime',
			label: '完成时间：',
			render: (text: any) => dayjs(text).format('YYYY-MM-DD HH:mm:ss')
		}
	]

	//  补款操作
	const payClick = (key: string) => {
		console.log(key)
		supplementPayment({ paymentMethod: key, refundSupplementId: returnOrderInfo?.id }).then(({ data }) => {
			console.log(data)
			window.open(data?.cashierUrlOfPC + '&ticket=' + data?.ticket)
		})
	}

	return (
		<Spin spinning={loading}>
			{returnOrderInfo?.id || list.length > 0 ? (
				<div style={{ marginTop: 16 }}>
					{returnOrderInfo?.id && (
						<>
							<TitleBar label="退补单" />
							<div className={modules['return-order']}>
								<div className={modules.card} onClick={() => setDetailModal({ open: true })}>
									<div
										className={modules.head}
										style={{
											background:
												returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)
													?.bgColor || ''
										}}
									>
										<div className={modules['head-value']}>
											<Space>
												<span style={{ fontWeight: 600, color: '#9d9d9d' }}>
													{returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)
														?.amountName || ''}
												</span>
												<span
													className={modules.status}
													style={{
														background:
															getReturnOrderStatusColor[returnOrderInfo?.status || 37]
													}}
												>
													{
														dict?.order_refund_supplement_status[
															returnOrderInfo?.status || 37
														]
													}
												</span>
											</Space>
											<div>
												<span style={{ color: '#F1761C', fontSize: '20px' }}>
													￥
													{returnOrderInfo?.amount === '' ? '--.--' : returnOrderInfo?.amount}
												</span>
												<span>元</span>
											</div>
										</div>
										<div className={modules.operate}>
											<Template
												open={
													getBtnJurisdiction(`/send-out-goods/send-order/pay`) &&
													returnOrderInfo?.isShowPayButton === true
												}
											>
												<Dropdown
													menu={{
														items: dict.map?.finance_wallet_account_type
															.map((i: { value: string }) => {
																return { ...i, key: i.value }
															})
															.filter((j: { value: string }) =>
																returnOrderInfo?.paymentMethodList
																	?.split(',')
																	?.includes(j.value)
															),
														onClick: v => {
															v.domEvent.stopPropagation()
															payClick(v.key)
														}
													}}
												>
													<Button
														type="primary"
														style={{ backgroundColor: '#F1761C', borderColor: '#F1761C' }}
													>
														支付
													</Button>
												</Dropdown>
											</Template>
											<div
												className={modules.sign}
												style={{
													border:
														returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)
															?.borderColor || '',
													color:
														returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)
															?.signColor || ''
												}}
											>
												{returnOrderTypeArr.find(i => i.value === returnOrderInfo?.type)
													?.typeName || ''}
											</div>
										</div>
									</div>
									{returnOrderColumns.map(j => {
										return (
											<div className={modules.content}>
												<span className={modules.label}>{j.label}</span>
												<span>
													{returnOrderInfo?.[j.value]
														? j.render
															? j.render(returnOrderInfo?.[j.value])
															: returnOrderInfo?.[j.value]
														: '--'}
												</span>
											</div>
										)
									})}
								</div>
							</div>
						</>
					)}
					<TitleBar label="交易账单" />
					{list.length > 0 && (
						<div className={modules.all}>
							{list?.map(val => {
								return (
									<div className={modules.order}>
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
												background: `linear-gradient(180deg, ${
													styleObj[val.type]?.background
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
															paddingLeft: '3px',
															paddingRight: '3px',
															borderRadius: '3px',
															marginLeft: '8px'
														}}
													>
														退补
													</span>
												)} */}
											</div>
											<div className={modules.num}>
												￥ {val.tradeAmount === '' ? '--.--' : val.tradeAmount ?? '--.--'}
												<span style={{ color: '#333', fontSize: '16px', fontWeight: 500 }}>
													元
												</span>
											</div>
											<span
												className={modules.type}
												style={{ backgroundColor: styleObj[val?.type]?.titleBgColor }}
											>
												{val.tradeType}
											</span>
										</div>
										<div className={modules.body}>
											{oppColumns.map(item => (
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
														{val[item.value as keyof TpaymentType] ?? '--'}
													</span>
												</div>
											))}
										</div>
									</div>
								)
							})}
						</div>
					)}
				</div>
			) : (
				<NoData />
			)}
			<ReturnOrderDetails
				open={detailModal.open}
				returnOrderInfo={returnOrderInfo}
				onClose={() => setDetailModal({ open: false })}
			/>
		</Spin>
	)
}
