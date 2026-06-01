import { useEffect, useState, useRef, memo } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import {
	Tooltip,
	Row,
	Col,
	Space,
	Button,
	Dropdown,
	Tabs,
	Spin,
	Modal,
	Table,
	message,
	Tag,
	Popover
} from '@shared/deps/antd'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import OverLine from '@/components/overLine'
import modules from './head.module.scss'
import { deepCopy, formatTime, getBtnJurisdiction, getDictDetails, toPrice } from '@/utils/common'
import themeConfigToken from '@/const/theme-config-token'
import EditDelivery from './edit-delivery'
import dayjs from '@shared/deps/dayjs'
import ConfirmModal from '@/components/confirm-modal'
import { orderCancel, orderDelete, orderPaymentCreate } from '@/api/order/detail'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import reactBus from '@/utils/react-bus'
import { useNavigate } from 'react-router-dom'
import store from '@/store'
import { checkCancelDirectly, getOrderPaymentAccountTypeList } from '@/api/order'
import { checkOrderCancelDirectly } from '@/api/cancel-order'
type Iprops = {
	detail: any
	setDetail: any
	getDetail: (getNewTrend?: boolean, updatePayList?: boolean) => void
	dict: any
	updateOrderList: () => void
}

let time: any
let systemTime: number
// 订单状态颜色
export const statusColor = (status: number | string) => {
	const obj: { [key: number | string]: string } = {
		17: '#45af2e', //已完成
		77: '#503fa6', // 待付款
		80: '#503fa6', // 待发货
		81: '#f3b617', // 部分发货
		82: '#f1761c', // 已发货
		83: '#f3b617', // 部分签收
		84: '#bcbcbc', // 已取消
		121: '#f3b617', // 部分付款
		122: '#f1761d', // 已付款
		124: '#503fa6', // 待接单
		125: '#f3b617', // 接单审批中
		126: '#f03c3c', //已拒单
		127: '#503fa6', //待提货
		128: '#f3b617', //部分提货
		129: '#f1761c', //已提货
		130: '#f1761c', //已接单
		92: '#bcbcbc' //草稿
	}
	return obj[status]
}
// 发货单状态颜色
export const orederStatusColor = (status: number | string) => {
	const obj: { [key: number | string]: string } = {
		17: '#45af2e', //已完成
		77: '#503fa6', // 待付款
		78: '#503fa6', // 待审核
		79: '#f1761c', // 已审核
		80: '#503fa6', // 待发货
		81: '#f3b617', // 部分发货
		82: '#f1761c', // 已发货
		83: '#f3b617', // 部分签收
		84: '#bcbcbc', // 已取消
		121: '#f3b617', // 部分付款
		122: '#f1761d', // 已付款
		123: '#503fa6', // 待审批
		22: '#f3b617', // 接单审批中
		23: '#f03c3c', //已驳回
		24: '#f1761c', //已通过
		163: '#f3b617' // 消息处理中
	}
	return obj[status]
}
const { APP_ENV } = store.getState().counter
export default function index({ detail, setDetail, getDetail, dict, updateOrderList }: Iprops) {
	const navigate: any = useNavigate()
	const [loading, setLoading] = useState(false)
	const [lastTime, setLastTime] = useState('00时00分00秒')
	const [loadNum, setLoadNum] = useState(0)
	const [menuItems, setMenuItems] = useState([])
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})
	const goPay = (key: string) => {
		console.log('去支付', detail?.id)
		setLoading(true)
		orderPaymentCreate({
			callbackType: 2,
			orderInfoId: detail?.id,
			selectedPaymentAccountType: key
		})
			.then((res: any) => {
				setLoading(false)

				if (res.code == '00000' && res.data.createResult) {
					window.open(res.data?.preTradeUrl?.cashierUrlOfPC + '&ticket=' + res.data?.preTradeUrl?.ticket)
					getDetail(false, true)
				}
			})
			.catch(err => {
				setLoading(false)

				if (err?.response?.data?.popupType == 1) return
				setModal_obj({
					open: true,
					title: '操作失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '更新订单' },
					contTxt: {
						title: '跳转收银台',
						txt: err?.response?.data?.msg,
						warn: '操作失败，请检查！'
					},
					onOk: () => {
						getDetail(true, true)
						setModal_obj({ open: false })
					}
				})
			})
	}
	useEffect(() => {
		console.log(detail)

		// return
		if (detail.id && detail?.orderStatus == 77 && loadNum < 3) {
			clearInterval(time)
			if (loadNum == 0) {
				fixTime(detail?.paymentDeadTime, detail?.nowSystemTime)
			}
			systemTime = detail?.nowSystemTime
			setLoadNum(num => num + 1)
			time = setInterval(() => {
				systemTime += 1000
				fixTime(detail?.paymentDeadTime, systemTime)
			}, 1000)
		}
		return () => {
			console.log('?????离开')
			clearInterval(time)
		}
	}, [detail])

	const baseConf = () => {
		let arr = [
			{
				name: 'totalAmount',
				title: '订单金额',
				value: !detail?.isNeedPay ? (
					'--'
				) : detail?.totalAmount ? (
					<>
						￥{toPrice(detail.totalAmount)}
						<span style={{ color: '#333333', fontSize: '16px', fontWeight: 500 }}>元</span>
					</>
				) : (
					'￥--.--'
				),
				type: 'mon'
			},
			{
				name: 'actualPaymentAmount',
				title: '已付金额(元)',
				value: detail?.actualPaymentAmount ? (
					<>
						￥{toPrice(detail.actualPaymentAmount)}
						<span style={{ color: '#333333', fontSize: '16px', fontWeight: 500 }}>元</span>
					</>
				) : (
					'￥--.--'
				),
				type: 'mon'
			},
			{
				name: 'nowPayableAmount',
				title: '本次应付金额',
				value: detail?.nowPayableAmount ? (
					<>
						￥{toPrice(detail.nowPayableAmount)}
						<span style={{ color: '#333333', fontSize: '16px', fontWeight: 500 }}>元</span>
					</>
				) : (
					'￥--.--'
				),
				type: 'mon'
			},
			{ name: 'orderType', title: '订单类型', value: dict.order_type[detail?.orderType?.toString()] },
			{
				name: 'customerName',
				title: '客户名称',
				value: (
					<OverLine autoWidth overLine={1}>
						{detail?.customerName ? detail?.customerName : '--'}
					</OverLine>
				)
			},
			{
				name: 'plannedDeliveryTime',
				title: '计划发货日期',
				value: detail.plannedDeliveryTime ? dayjs(detail.plannedDeliveryTime).format('YYYY-MM-DD') : ''
			}
		]
		// 待付款
		if (detail?.orderStatus != '77') {
			arr = arr.filter(v => !['nowPayableAmount'].includes(v?.name))
		}
		return arr
	}
	const clickCancel = useMemoizedFn(async () => {
		let { data } = await checkCancelDirectly(detail.id)

		if (data) {
			setModal_obj({
				title: '取消确认',
				closeButtonProps: { value: '我再想想', show: true },
				okButtonProps: {
					value: '取消订单',
					type: 'default',
					style: { borderColor: '#ff4d4f', color: '#ff4d4f' }
				},
				open: true,
				loading: false,
				contTxt: {
					title: '取消订单',
					txt: '取消后，订单将失效不可用',
					warn: '请确认，是否继续取消？'
				},
				onOk: goCancel
			})
		} else {
			navigate(toPath('/order-center/cancel-order/apply'), {
				state: { isEdit: false, orderType: detail.orderType, id: detail.id, orderInfoCode: detail.code }
			})
		}
	})
	const clickDelete = () => {
		setModal_obj({
			title: '删除确认',
			closeButtonProps: { value: '取消', show: true },
			okButtonProps: { value: '删除' },
			open: true,
			loading: false,
			contTxt: {
				title: '删除订单',
				txt: '删除后，订单将不可恢复',
				warn: '请确认，是否继续删除？'
			},
			onOk: goDelete
		})
	}
	// 取消订单确认
	const goCancel = async () => {
		try {
			setModal_obj({ loading: true })
			// let res: any = await orderCancel(detail.id)
			let res: any = await checkOrderCancelDirectly(detail.id)
			if (res.code === '00000') {
				message.success('订单取消成功')
				getDetail(true, true)
				setModal_obj({ open: false })
			}
			setModal_obj({ loading: false })
		} catch (err: any) {
			if (err?.response?.data?.popupType == 1) return

			setModal_obj({
				open: true,
				title: '操作失败',
				loading: false,
				closeButtonProps: { show: false },
				okButtonProps: { value: '确定' },
				onOk: () => {
					setModal_obj({ open: false })
					getDetail(true, true)
				},
				contTxt: {
					title: '取消订单',
					txt: err?.response?.data?.msg,
					warn: '操作失败，请检查！'
				}
			})
		}
	}
	// 删除订单确认
	const goDelete = async () => {
		try {
			setModal_obj({ loading: true })

			let res: any = await orderDelete(detail.id)
			if (res.code === '00000') {
				message.success('订单删除成功')
				setModal_obj({ open: false })
				reactBus.$emit('closeCurrentPage')
				navigate(toPath('/order'))
			}
			setModal_obj({ loading: false })
		} catch (error) {
			setModal_obj({ loading: false })
		}
	}
	const fixTime = (mytime: string | number, nowTime: number) => {
		let nowDate = +new Date(nowTime)
		let lastDate = +new Date(mytime)
		let last = lastDate - nowDate

		if (last < 0 && loadNum < 3) {
			// message.error('已经到截止时间')
			clearTimeout(time)
			getDetail(true, true)

			setLastTime('00时00分00秒')
			return
		}
		if (last < 0) {
			return setLastTime('00时00分00秒')
		}
		let tian = last / (24 * 3600 * 1000)
		let yu1 = last % (24 * 3600 * 1000)

		let hours = parseInt((yu1 / (3600 * 1000)).toString())
		let yu2 = yu1 % (3600 * 1000)

		let minutes = parseInt((yu2 / (60 * 1000)).toString())
		let yu3 = yu2 % (60 * 1000)

		let seconds = parseInt((yu3 / 1000).toString())
		setLastTime(
			`${hours >= 0 ? (hours > 9 ? hours : '0' + hours) + '时' : ''}${
				minutes >= 0 ? (minutes > 9 ? minutes : '0' + minutes) + '分' : ''
			}${seconds >= 0 ? (seconds > 9 ? seconds : '0' + seconds) + '秒' : ''} `
		)
	}
	const btnConfig: Record<string, any> = {
		// 支付: {
		// 	style: { backgroundColor: '#f1761c', color: '#fff', borderColor: '#f1761c' },
		// 	loading,
		// 	func: goPay,
		// 	needLine: true
		// },
		取消订单: {
			func: clickCancel,
			permission: getBtnJurisdiction('/order-center/order/cancel'),
			danger: true
		},
		删除订单: {
			func: clickDelete,
			permission: true,
			danger: true
		},
		申请改发: {
			style: { color: themeConfigToken.colorPrimary, borderColor: themeConfigToken.colorPrimary },
			permission: true,
			func: () => {
				navigate(toPath('/send-out-goods/send-order/change-shipping-info'), {
					state: {
						id: detail?.orderDeliveryInfoId,
						status: 'create',
						orderId: detail?.id
					}
				})
			}
		},
		修改订单: {
			permission: getBtnJurisdiction('/order-center/order/edit'),
			style: { color: themeConfigToken.colorPrimary, borderColor: themeConfigToken.colorPrimary },
			func: () => {
				console.log('修改订单')
				navigate(toPath('/order-center/order/edit'), {
					state: {
						isEdit: true,
						orderType: detail.orderType,
						// orderSource: detail?.orderSource,
						id: detail.id,
						placeOrderType: detail.customerArchivesId ? 2 : 1
					}
				})
			}
		}
		// 提交发货单: {
		// 	style: { color: themeConfigToken.colorPrimary, borderColor: themeConfigToken.colorPrimary },
		// 	func: () => {
		// 		console.log('提交发货单', detail)
		// 		navigate(toPath('/send-out-goods/send-order/add'), {
		// 			state: {
		// 				orderId: detail.id,
		// 				type: 2,
		// 				customerName: detail?.customerName,
		// 				productLine: detail?.productLine,
		// 				createdName: detail?.createdName,
		// 				channelOutletsId: detail?.channelOutletsId,
		// 				customerSource: detail?.customerSource,
		// 				customerArchivesId: detail?.customerArchivesId
		// 			}
		// 		})
		// 	}
		// }
	}
	const handleClickDropMenu = (key: string) => {
		goPay(key)
	}
	const onOpenChange = (visible: boolean) => {
		if (visible) {
			getOrderPaymentAccountTypeList(detail?.id).then(({ data }) => {
				const methodArr = data.map((i: { paymentMethod: number; isCanChoose: boolean }) => {
					return {
						label: dict?.finance_wallet_account_type?.[i.paymentMethod],
						key: i.paymentMethod,
						disabled: !i.isCanChoose
					}
				})
				setMenuItems(methodArr)
			})
		}
	}
	return (
		<>
			<div className={modules.header}>
				<div className={modules['header-top']}>
					<div className={modules.name}>
						<div className={modules.title}>
							<Tooltip
								overlayClassName={'oppty-title'}
								placement={'bottom'}
								title={<span style={{ color: '#333' }}>{detail?.code}</span>}
								color={'#fff'}
							>
								<div className={modules.txt}>
									{dict?.order_product_line[detail?.productLine]}-
									{dict?.order_type[detail?.orderType]} ({detail?.code})
								</div>
							</Tooltip>
						</div>
						<div className={modules.status} style={{ backgroundColor: statusColor(detail?.orderStatus) }}>
							{dict.order_status[detail?.orderStatus]}
						</div>
						{detail.orderStatus == 77 ? (
							<div>
								剩余支付时间：<span style={{ color: '#F03C3C' }}>{lastTime}</span>
							</div>
						) : (
							<></>
						)}
					</div>
					<Space size={16}>
						{detail?.statusActionList?.map((v: string) => {
							if (v === '查看') return
							if (v === '修改配送信息' && getBtnJurisdiction('/order-center/order/edit-send-info')) {
								return (
									<EditDelivery
										dict={dict}
										detail={detail}
										updateOrderList={updateOrderList}
										getDetail={getDetail}
									></EditDelivery>
								)
							}
							if (v === '支付' && getBtnJurisdiction('/order-center/order/pay')) {
								return (
									<Dropdown
										menu={{ items: menuItems, onClick: v => handleClickDropMenu(v.key) }}
										onOpenChange={visible => onOpenChange(visible)}
									>
										<Button
											style={{
												backgroundColor: '#f1761c',
												color: '#fff',
												borderColor: '#f1761c'
											}}
										>
											{v}
										</Button>
									</Dropdown>
								)
							}
							return (
								<>
									{btnConfig[v]?.permission && (
										<Button
											danger={btnConfig[v]?.danger}
											style={btnConfig[v]?.style}
											loading={btnConfig[v]?.loading}
											onClick={btnConfig[v]?.func}
										>
											{v}
										</Button>
									)}
									{btnConfig[v]?.permission && btnConfig[v]?.needLine && (
										<div className={modules.line}></div>
									)}
								</>
							)
						})}
					</Space>
				</div>
				<Row className={modules['header-cont']}>
					{baseConf().map((i, index) => (
						<div
							key={index}
							className={`${modules.item} ${!index ? modules.firstItem : ''} ${
								index == baseConf().length - 1 ? '' : modules.line
							}`}
						>
							<div className={modules.title}>{i.title}</div>
							<div
								className={modules.cont}
								style={{
									color: i.type == 'mon' ? '#503fa6' : '#333333',
									fontSize: i.type == 'mon' ? '20px' : '16px',
									fontWeight: i.type == 'mon' ? 'bold' : '500'
								}}
							>
								<div style={{ lineHeight: '16px' }}>
									<>{i.value}</>
								</div>
								{i.name == 'nowPayableAmount' && !detail?.isLastPayNode && (
									<div className={modules.tips}>
										<ExclamationCircleOutlined
											style={{
												color: '#FF0000',
												marginRight: '4px'
											}}
										/>
										未付金额在后续环节支付
									</div>
								)}
							</div>
						</div>
					))}
				</Row>
				<MyModal
					onCancel={() => {
						setModal_obj({ open: false })
					}}
					closable
					width={360}
					{...modal_obj}
				></MyModal>
			</div>
		</>
	)
}
