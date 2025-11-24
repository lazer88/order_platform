import React from '@shared/deps/react'
import { Button, Tabs, DatePicker, Space, Spin, Modal, Table, message, Tag, Popover } from '@shared/deps/antd'
import { useState, useEffect, useRef } from '@shared/deps/react'
import modules from './order.module.scss'
import { getStatusColor } from '@/views/approval/order-info/view/approve/const'
import { getPaymentRecord } from '@/api/order-management/order/order-detail'
import dayjs from '@shared/deps/dayjs'
import { getDictInfo, toPrice } from '@/utils'
import NoData from '@/components/no-data'
import { STRUCTURE } from '@/utils/dict.handler'

type props = {
	id: number
}
const dict = await getDictInfo('order_trade_bill_trade_type,order_trade_bill_trade_status,order_trade_bill_scene', false, STRUCTURE.OBJECT_MAP)
export default function index(props: props) {
	const { id } = props
	const [payData, setPayData] = useState([])

	useEffect(() => {
		init()
	}, [id])
	const init = () => {
		getPaymentRecord(id)
			.then((res: any) => {
				const { code, data } = res
				if (code === '00000') {
					// data?.map((v: { businessCode: string; scene: number }) => {
					// 	v.businessCode = '6666'
					// 	v.scene = 2
					// })
					setPayData(data)
				}
			})
			.finally(() => { })
	}
	const getTypeColor = (type: number) => {
		const obj: { [key: number]: { color: string; background: string } } = {
			1: { color: '#F1761C', background: '#fef8e9' }, //消费
			2: { color: '#F3B617', background: '#fef8e9' }, //冻结
			3: { color: '#F03C3C', background: '#feece9' }, //退款
			4: { color: '#503FA6', background: '#efedf7' } //解冻
		}
		return obj[type]
	}
	const oppColumns = [
		{
			value: 'tradeBillNo',
			label: '交易单号：'
		},
		{
			value: 'walletName',
			label: '交易客户：'
		},
		{
			value: 'accountName',
			label: '交易账户：'
		},
		{
			value: 'tradeType',
			label: '交易类型：',
			render: (value: number) => {
				return <>{dict?.order_trade_bill_trade_type[value]}</>
			}
		},
		{
			value: 'tradeCreatedTime',
			label: '创建时间：',
			render: (value: number) => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : ''
			}
		},
		{
			value: 'tradeClosedTime',
			label: '完成时间：',
			render: (value: number) => {
				return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
			}
		},
		{
			value: 'tradeStatus',
			label: '交易状态：',
			render: (value: number) => {
				return (
					<span style={{ color: getStatusColor(+value) }}>{dict?.order_trade_bill_trade_status[value]}</span>
				)
			}
		}
	]
	return (
		<>
			{payData?.length > 0 ? (
				<div className={modules.all}>
					{payData.map((item: any, index: number) => {
						return (
							<div className={modules.order} key={index}>
								{
									item.scene == 2 && item?.businessCode && <div className={modules.cancelCode}>
										取消申请单（{item?.businessCode}）
									</div>
								}
								<div
									className={modules.top}
									style={{
										paddingTop: item.scene == 2 ? '36px' : '16px',
										background: `linear-gradient(180deg, ${getTypeColor(+item.tradeType)?.background
											}, rgba(243,36,23,0.00) 100%)`
									}}
								>
									<div className={modules.title}>交易金额</div>
									<div className={modules.num}>
										<span style={{ fontSize: '22px', color: '#F1761C', fontWeight: 600 }}>
											￥{item.tradeAmount === '' ? '--.--' : toPrice(item.tradeAmount)}
											<span style={{ fontSize: '18px', color: '#333333', fontWeight: 400 }}>
												元
											</span>
										</span>
										{item.tradeType && (
											<span
												className={modules.tag}
												style={{
													backgroundColor: getTypeColor(+item.tradeType)?.color
												}}
											>
												{dict?.order_trade_bill_trade_type[item.tradeType]}
											</span>
										)}
									</div>
								</div>
								<div className={modules.body}>
									{oppColumns.map(({ value, label, render }, index) => (
										<div className={modules.item} key={label}>
											<span className={modules.la}>{label}</span>
											<span className={modules.va}>
												{item && (render ? render(item[value]) : item[value])}
											</span>
										</div>
									))}
								</div>
							</div>
						)
					})}
				</div>
			) : (
				<NoData style={{ height: '400px' }}></NoData>
			)}
		</>
	)
}
