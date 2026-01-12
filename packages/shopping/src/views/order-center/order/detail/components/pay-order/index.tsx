import React, { useImperativeHandle } from '@shared/deps/react'
import { Button, Tabs, DatePicker, Space, Spin, Modal, Table, message, Tag, Popover } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import modules from './order.module.scss'
import { getPaymentRecord } from '@/api/order/detail'
import NoData from '@/components/no-data'
import { getDictDetails } from '@/utils/common'
import dayjs from '@shared/deps/dayjs'
import { ObjectMapStructure } from '@/utils/dict.handler'
type Props = {
	id: number
	myRef: any
}
type TpaymentType = {
	businessCode?: string
	scene?: string
	tradeBillNo: string
	tradeCreatedTime: string
	accountName: string
	tradeStatus: string
	tradeType: number
	tradeAmount: string
	tradeClosedTime: string
	type: number
	status: number
}
const dict = await getDictDetails(
	'order_trade_bill_trade_status,order_trade_bill_trade_type',
	false,
	ObjectMapStructure
)
export default function index(props: Props) {
	const [list, setList] = useState<TpaymentType[]>([])
	const [loading, setLoading] = useState(false)
	useEffect(() => {
		getPaylist()
	}, [])

	const styleObj: { [key: number]: { titleBgColor: string; background: string } } = {
		1: { titleBgColor: '#F1761C', background: '#fef8e9' }, //消费
		2: { titleBgColor: '#F3B617', background: '#fef8e9' }, //冻结
		3: { titleBgColor: '#F03C3C', background: '#feece9' }, //退款
		4: { titleBgColor: '#503FA6', background: '#efedf7' } //解冻
	}
	const getPaymentStatusColor: { [key: number]: string } = {
		145: '#503FA6', // 待支付
		159: '#F1761C', // 支付中
		160: '#F1761C', // 退款中
		161: '#503FA6', // 待冻结
		162: '#503FA6', // 待解冻
		146: '#45AF2E', // 支付成功
		147: '#F03C3C', // 支付失败
		149: '#B0AEB9', // 取消交易
		148: '#B0AEB9', // 交易关闭
		150: '#503FA6', // 待退款
		151: '#45AF2E', // 退款成功
		152: '#F03C3C', // 退款失败
		157: '#45AF2E', // 解冻成功
		158: '#F03C3C', // 解冻失败
		154: '#45AF2E', // 冻结成功
		155: '#F03C3C' // 冻结失败
	}
	const getPaylist = async () => {
		setLoading(true)
		let res: any = await getPaymentRecord({ id: props.id })
		console.log(res)
		setLoading(false)

		if (res.code == '00000') {
			setList(
				res.data?.map((item: TpaymentType) => ({
					...item,
					// scene: 2,
					// businessCode: '6666',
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
	useImperativeHandle(props.myRef, () => ({
		getPaylist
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

	return (
		<Spin spinning={loading}>
			<div className={modules.all}>
				{list?.length ? (
					list?.map(val => {
						return (
							<div className={modules.order}>
								{Number(val?.scene) === 3 && val?.businessCode && (
									<div className={modules.cancelCode}>取消申请单（{val?.businessCode}）</div>
								)}
								<div
									className={modules.top}
									style={{
										paddingTop: Number(val?.scene) === 3 ? '36px' : '16px',
										background: `linear-gradient(180deg, ${
											styleObj[val.type]?.background
										}, rgba(243,36,23,0.00) 100%)`
									}}
								>
									<div className={modules.title}>交易金额</div>
									<div className={modules.num}>
										￥ {val.tradeAmount === '' ? '--.--' : val.tradeAmount ?? '--.--'}
										<span style={{ color: '#333', fontSize: '16px' }}>元</span>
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
					})
				) : (
					<NoData style={{ height: '400px', margin: 'auto' }}></NoData>
				)}
			</div>
		</Spin>
	)
}
