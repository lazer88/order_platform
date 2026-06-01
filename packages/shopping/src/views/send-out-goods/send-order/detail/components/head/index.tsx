import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { useEffect, useState, useRef, useMemo } from '@shared/deps/react'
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
	Popover,
	Typography,
	MenuProps
} from '@shared/deps/antd'
import OverLine from '@/components/overLine'
import AuthWrapper from '@/components/auth-wrapper'

import modules from './head.module.scss'

import {
	showStringByLength,
	getDictDetails,
	toPrice,
	getBtnJurisdiction,
	downLoadFn,
	downloadFileFromUrl
} from '@/utils/common'
import { orederStatusColor } from '@/views/order-center/order/detail/components/head'
import EditDelivery from './edit-delivery'
import FormRender, { FormInstance } from '@/components/form-render'
import ComModal from '@/components/confirm-modal'
import ConfirmModal, { ConfirmProps } from '@/components/confirm-modal'
import { useSetState, useMemoizedFn } from '@shared/deps/ahooks'

import {
	cancleDelivery,
	checkDeliveryNode,
	editDeliveryInfo,
	executeFullOrderCancel,
	getDeliveryDetail,
	getImportShippedFileUrl,
	sendOrderPaymentCreate
} from '@/api/send-out-goods/send-order'
import dayjs from '@shared/deps/dayjs'
import store from '@/store'
import { getDeliveryMethod, getDeliveryPaymentAccountTypeList } from '@/api/send-out-goods/send-order/add'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { getFailType } from '@/views/order-center/order/detail/const'
import DeliveryBth from './delivery-bth'
import { DownOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import Template from '@/components/template'
import { DELIVERY_CHANGE_OPTIONS, LESS_THAN_NAME } from './config'
import PushToErpBtn from './components/push-to-erp-btn'
const { APP_ENV } = store.getState().counter

type Iprops = {
	detail: any
	getDetail: Function
}

let time: any = null
let systemTime: number
export default function index({
	detail,
	getDetail,
	dict,
	updateOrderList
}: {
	detail: any
	getDetail: Function
	dict: any
	updateOrderList: any
}) {
	// console.log('detail', detail, dict)
	console.log(DELIVERY_CHANGE_OPTIONS)

	const [modalData, setModalData] = useSetState<ConfirmProps>({
		title: '',
		description: '',
		visible: false
	})
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})
	const [loadNum, setLoadNum] = useState(0)
	// const [headDetail, setHeadDetail] = useSetState<any>({})
	const [lastTime, setLastTime] = useState('00时00分00秒')
	const [loading, setLoading] = useState(false)
	const navigate: any = useNavigate()
	const [menuItems, setMenuItems] = useState([])
	const { pathname, state: HistoryState } = useLocation()

	// const [time, setTime] = useState<any>()

	const goPay = (key: string) => {
		console.log('去支付')
		sendOrderPaymentCreate({
			callbackType: 2,
			orderDeliveryInfoId: detail?.id,
			selectedPaymentAccountType: key
		})
			.then((res: any) => {
				if (res.code == '00000' && res.data.createResult) {
					window.open(res.data?.preTradeUrl?.cashierUrlOfPC + '&ticket=' + res.data?.preTradeUrl?.ticket)
					getDetail(true)
				}
			})
			.catch(err => {
				console.log(err)
				if (err?.response?.data?.popupType == 1) return

				setModal_obj({
					open: true,
					title: '操作失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '更新发货单' },
					contTxt: {
						title: '跳转收银台',
						txt: err?.response?.data?.msg,
						warn: '操作失败，请检查！'
					},
					onOk: () => {
						setModal_obj({ open: false })
						getDetail(true)
					}
				})
			})
	}

	useEffect(() => {
		if (detail?.id && detail?.deliveryStatus == 77 && loadNum <= 3) {
			clearInterval(time)
			if (loadNum == 0) {
				fixTime(detail?.updatedTime + detail?.orderDeliveryCanalLevelValue * 1000, detail?.currentTime)
			}
			systemTime = detail?.currentTime
			setLoadNum(num => num + 1)
			time = setInterval(() => {
				// console.log('倒计时')
				systemTime += 1000
				fixTime(detail?.updatedTime + detail?.orderDeliveryCanalLevelValue * 1000, systemTime)
			}, 1000)
		}
		return () => {
			clearInterval(time)
			systemTime = 0
		}
	}, [detail])
	const baseConf = () => {
		let arr = [
			{
				name: 'totalAmount',
				title: '商品金额(元)',
				value:
					detail?.isNotNeedToPay === true && detail?.deliveryInfoType === 2
						? '--'
						: detail?.hasPriceVisible
							? toPrice(detail?.totalAmount)
							: '--.--',
				type: 'mon'
			},
			{
				name: 'actualPaymentAmount',
				title: '实付金额(元)',
				value:
					detail?.hasPriceVisible && detail?.actualPaymentAmount
						? toPrice(detail?.actualPaymentAmount)
						: '--.--',
				type: 'mon',
				style: { color: '' }
			},
			{
				name: 'paymentAmountThisTime',
				title: '应付金额(元)',
				value: detail?.paymentAmountThisTime ? toPrice(detail?.paymentAmountThisTime) : '--.--',
				type: 'mon'
			},
			{ name: 'customerName', title: '客户名称', value: detail?.customerName },
			{
				name: 'plannedDeliveryTime',
				title: '计划发货日期',
				value: detail?.plannedDeliveryTime ? dayjs(detail.plannedDeliveryTime).format('YYYY-MM-DD') : ''
			}
		]

		if (detail?.deliveryStatus != '77') {
			arr = arr.filter(v => !['paymentAmountThisTime'].includes(v?.name))
		}
		return arr
	}

	//  取消发货单
	const cancelSend = useMemoizedFn(() => {
		// 待付款和已驳回则进行整单取消，其他情况均进行取消申请
		const cancelWholeStatus = [23, 77]
		if (!cancelWholeStatus.includes(detail?.deliveryStatus as number)) {
			navigate('/send-out-goods/cancel-delivery/add', { state: { id: detail?.id } })
		} else {
			setModalData({
				visible: true,
				title: '取消确认',
				width: 360,
				description: (
					<>
						<div style={{ fontWeight: 'bold' }}>取消发货单</div>
						<div style={{ fontWeight: 'normal', padding: '8px 0' }}>取消后，发货单将失效，不可用</div>
					</>
				),
				warningMsg: '请确认，是否继续？',
				footer: [
					<>
						<Button type="primary" ghost onClick={() => setModalData({ visible: false })}>
							我再想想
						</Button>
						<Button
							style={{ borderColor: 'red', color: 'red' }}
							loading={modalData?.loading}
							onClick={() => cancelSendExcludeOutStore()}
						>
							取消发货单
						</Button>
					</>
				]
			})
		}
	})

	// 取消除了外仓单以外的其他发货单
	const cancelSendExcludeOutStore = useMemoizedFn(() => {
		setModalData({
			footer: [
				<>
					<Button type="primary" ghost onClick={() => setModalData({ visible: false })}>
						我再想想
					</Button>
					<Button style={{ borderColor: 'red', color: 'red' }} loading={true}>
						取消发货单
					</Button>
				</>
			]
		})
		cancleDelivery(detail)
			.then((res: any) => {
				if (res.code == '00000') {
					getDetail(true)
					message.success('发货单取消成功')
					setModalData({ visible: false, loading: false })
				}
			})
			.catch(err => {
				console.log(err)
				setModalData({ visible: false, loading: false })
				if (err?.response?.data?.popupType == 1) return
				setModalData({
					visible: true,
					title: '操作失败',
					width: 360,
					description: (
						<>
							<div style={{ fontWeight: 'bold' }}>取消发货单</div>
							<div style={{ fontWeight: 'normal', padding: '8px 0' }}>{err?.response?.data?.msg}</div>
						</>
					),
					warningMsg: '操作失败，请检查！',
					footer: [
						<>
							<Button type="primary" onClick={() => setModalData({ visible: false })}>
								确认
							</Button>
						</>
					]
				})
			})
	})

	//  整单取消
	const cancelWhole = useMemoizedFn((id: number) => {
		setModalData({ visible: false })
		executeFullOrderCancel(id)
			.then(({ data }) => {
				if (data) {
					getDetail(true)
					message.success('发货单取消成功')
				}
			})
			.catch(err => {
				if (err?.response?.data?.popupType === 2) {
					setModalData({
						visible: true,
						title: '操作失败',
						width: 360,
						description: (
							<>
								<div style={{ fontWeight: 'bold' }}>取消发货单</div>
								<div style={{ fontWeight: 'normal', padding: '8px 0' }}>{err?.response?.data?.msg}</div>
							</>
						),
						warningMsg: '操作失败，请检查！',
						footer: [
							<>
								<Button type="primary" onClick={() => setModalData({ visible: false })}>
									确认
								</Button>
							</>
						]
					})
				}
			})
	})

	const fixTime = (mytime: string | number, nowTime: number) => {
		let nowDate = +new Date(nowTime)
		let lastDate = +new Date(mytime)
		let last = lastDate - nowDate
		console.log(last)
		if (last < 0 && loadNum <= 3) {
			clearTimeout(time)
			getDetail(true)
			setLastTime('00时00分00秒')
			return
		}
		if (last < 0) return setLastTime('00时00分00秒')
		let tian = last / (24 * 3600 * 1000)
		let yu1 = last % (24 * 3600 * 1000)
		let hours = parseInt((yu1 / (3600 * 1000)).toString())
		let yu2 = yu1 % (3600 * 1000)
		let minutes = parseInt((yu2 / (60 * 1000)).toString())
		let yu3 = yu2 % (60 * 1000)
		let seconds = parseInt((yu3 / 1000).toString())
		setLastTime(
			`${hours >= 0 ? (hours > 9 ? hours : '0' + hours) + '时' : ''}${minutes >= 0 ? (minutes > 9 ? minutes : '0' + minutes) + '分' : ''
			}${seconds >= 0 ? (seconds > 9 ? seconds : '0' + seconds) + '秒' : ''} `
		)
	}

	const handleClickDropMenu = (key: string) => {
		goPay(key)
	}
	const onOpenChange = (visible: boolean) => {
		if (visible) {
			getDeliveryPaymentAccountTypeList(detail?.id).then(({ data }) => {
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

	const onDropdownClick: MenuProps['onClick'] = e => {
		if (DELIVERY_CHANGE_OPTIONS.find(i => i.key === e.key).label === LESS_THAN_NAME) {
			//  零担申请
			navigate('/send-out-goods/less-than-truckload/create', {
				state: {
					warehouseCode: detail?.warehouseCodeList?.[0],
					orderDeliveryInfoCode: detail?.code
				}
			})
		} else {
			navigate('/send-out-goods/redelivery-application/create', {
				state: {
					targetPath: pathname,
					deliveryType: e.key,
					warehouseCode: detail?.warehouseCodeList?.[0],
					orderDeliveryInfoCode: detail?.code
				}
			})
		}
	}
	// 下载厂家发运信息
	const downImportShippedFileUrl = async () => {
		let res = await getImportShippedFileUrl(detail?.id)
		console.log(res.data)
		// console.log(res)
		res.data && downloadFileFromUrl(res.data, res.data.split('/').pop().split('.').slice(-2).join('.'))
	}

	const btnConfig: Record<string, JSX.Element> = {
		支付: (
			// <Button
			// 	style={{
			// 		backgroundColor: '#f1761c',
			// 		color: '#fff',
			// 		borderColor: '#f1761c',
			// 		width: '96px'
			// 	}}
			// 	loading={loading}
			// 	onClick={goPay}
			// >
			// 	支付
			// </Button>
			<Template open={getBtnJurisdiction('/send-out-goods/send-order/pay')}>
				<Dropdown
					menu={{ items: menuItems, onClick: v => handleClickDropMenu(v.key) }}
					onOpenChange={visible => onOpenChange(visible)}
				>
					<Button
						style={{
							backgroundColor: '#f1761c',
							color: '#fff',
							borderColor: '#f1761c',
							width: '96px'
						}}
					>
						支付
					</Button>
				</Dropdown>
			</Template>
		),
		修改发货单: (
			<Template type="btn" src="/send-out-goods/send-order/edit">
				<Button
					onClick={() => {
						navigate('/send-out-goods/send-order/edit', {
							state: { deliveryId: detail?.id }
						})
					}}
					className={modules.myButton}
				>
					修改发货单
				</Button>
			</Template>
		),
		申请改发: (
			<>
				<Template
					type="btn"
					src="/send-out-goods/send-order/change-shipping-info"
					open={![4, 5, 6].includes(detail?.orderType) && detail?.statusActionList?.includes('申请改发')}
				>
					<Dropdown menu={{ items: DELIVERY_CHANGE_OPTIONS, onClick: onDropdownClick }}>
						<Button className={modules.myButton}>
							申请改发
							<DownOutlined />
						</Button>
					</Dropdown>
				</Template>
			</>
		),
		取消发货单: (
			<Button onClick={cancelSend} style={{ borderColor: 'red', color: 'red' }}>
				取消发货单
			</Button>
		)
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
									{detail?.productLine && dict?.order_product_line
										? dict?.order_product_line[detail?.productLine]
										: ''}{' '}
									（{detail?.code}）{' '}
								</div>
							</Tooltip>
						</div>
						<div
							className={modules.status}
							style={{
								backgroundColor: detail?.deliveryStatus
									? orederStatusColor(detail?.deliveryStatus) ?? '#000'
									: undefined
							}}
						>
							{dict.order_delivery_status[detail?.deliveryStatus]}
						</div>
						{detail?.deliveryStatus == 77 ? (
							<div style={{ color: '#9D9D9D', fontWeight: 'bold' }}>
								剩余时间：<span style={{ color: '#F03C3C' }}>{lastTime}</span>
							</div>
						) : (
							<></>
						)}
					</div>
					<Space size={16}>
						{detail?.statusActionList?.map((v: string, index: number) => {
							if (v === '查看') return
							if (v == '修改配送信息') {
								return (
									<>
										<Template type="btn" src="/send-out-goods/send-order/edit-delivery">
											<DeliveryBth
												dict={dict}
												getDetail={getDetail}
												detail={detail}
												updateOrderList={updateOrderList}
											/>
										</Template>
										<Template type="btn" src="/send-out-goods/send-order/edit-delivery">
											{index !== detail?.statusActionList?.length - 1 && (
												<div className={modules.line}></div>
											)}
										</Template>
									</>
								)
							} else {
								return (
									<>
										{btnConfig[v]}
										{index !== detail?.statusActionList?.length - 1 && (
											<div className={modules.line}></div>
										)}
									</>
								)
							}
						})}
						<Template type='btn' src={"/send-out-goods/send-order/push-to-erp"}>
							<Template open={detail.pushToErpVisible}>
								<PushToErpBtn id={detail?.id} code={detail?.code} />
							</Template>
						</Template>
						<Template
							type="btn"
							open={
								detail.orderType == 4 &&
								[81, 82, 83, 17].includes(detail.deliveryStatus) &&
								getBtnJurisdiction('/send-out-goods/send-order/factory-send-file')
							}
						>
							<Button onClick={downImportShippedFileUrl} type="primary">
								下载厂家发运信息
							</Button>
						</Template>
					</Space>
				</div>
				<Row className={modules['header-cont']}>
					{baseConf().map((i, index) => (
						<div
							key={index}
							className={`${modules.item} ${index == baseConf().length - 1 ? '' : modules.line}`}
						>
							<div className={modules.title}>{i.title}</div>
							<div
								className={modules.cont}
								style={{
									color: i.type == 'mon' ? '#503fa6' : '#333333',
									fontSize: i.type == 'mon' ? '20px' : '16px',
									fontWeight: i.type == 'mon' ? '600' : '400'
								}}
							>
								<div style={{ lineHeight: '16px' }}>
									{i.type == 'mon' && i.value !== '--' ? (
										<span style={{ color: i.name === 'paymentAmountThisTime' ? '#F1761C' : '' }}>
											￥{i.value}
										</span>
									) : (
										<OverLine autoWidth overLine={1}>
											{i.value ? i.value : '--'}
										</OverLine>
									)}
									{i.type == 'mon' && i.value != '--.--' && i.value !== '--' && (
										<span style={{ color: '#333333', fontSize: '16px', fontWeight: 500 }}>元</span>
									)}
								</div>
								{i.name == 'paymentAmountThisTime' && detail?.isLastPayNode === false ? (
									<div className={modules.tips}>
										<ExclamationCircleOutlined
											style={{
												color: '#FF0000',
												marginRight: '4px'
											}}
										/>
										未付金额在后续环节支付
									</div>
								) : (
									''
								)}
							</div>
						</div>
					))}
				</Row>
				<ComModal {...modalData} onCancel={() => setModalData({ visible: false })} />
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
