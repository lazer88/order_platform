import React, { useEffect, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import modules from './index.module.scss'
import { Button, Dropdown, Space, Table, Typography, message } from '@shared/deps/antd'
import themeConfigToken from '@/const/theme-config-token'
import { useSetState } from '@shared/deps/ahooks'
import { useLocation, useNavigate } from 'react-router-dom'
import { ColumnsType } from '@shared/deps/antd'
import { deepCopy, getDictDetails } from '@/utils/common'
import { getFailType, getOrderStatusColor } from '../detail/const'
import { getSystemTime, orderPaymentCreate } from '@/api/order/detail'
// import { getOrderType } from '../create/config'
import store from '@/store'
import MyModal, { ModalState } from '../components/my-modal'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import reactBus from '@/utils/react-bus'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { getOrderPaymentAccountTypeList } from '@/api/order'
import { getOrderType } from '../create/newConfig'
import icon1 from '@/views/order-center/order/submit/images/icon1.png'

let time: any = null
let systemTime: number
const dict = await getDictDetails(
	'order_product_line,order_status,finance_wallet_account_type',
	false,
	ObjectMapStructure
)

type TOrder = {
	paymentAmount: number
	id: number
	orderType: number
	payTime: string
	orderStatus: number
	nowPayableAmount?: string
	code?: string
	productLine?: number
	customerName?: string
}


export default function index() {
	console.log('dict33333', dict)

	const navigate: any = useNavigate()
	const { state }: any = useLocation()
	const [payTime, setPayTime] = useState('')
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})
	const [tableData, setTableData] = useState<any>([])
	const [menuItems, setMenuItems] = useState([])

	const handleClickDropMenu = (key: string, orderId: number) => {
		goPay(key, orderId)
	}
	const onOpenChange = (visible: boolean, orderId: number) => {
		if (visible) {
			getOrderPaymentAccountTypeList(orderId).then(({ data }) => {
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

	const orderColumns: ColumnsType<TOrder> = [
		{
			width: 70,
			title: '序号',
			dataIndex: 'key',
			render: (text: string, record: TOrder, index: number) => <>{index + 1}</>
		},
		{
			width: 200,
			title: '操作',
			dataIndex: 'operations',
			render: (text: string, record: TOrder, index: number) => (
				<Space>
					<Typography.Link onClick={() => goDetail(record)}>查看订单</Typography.Link>
					{record?.orderStatus == 77 ? (
						<Dropdown
							menu={{ items: menuItems, onClick: v => handleClickDropMenu(v.key, record.id) }}
							onOpenChange={visible => onOpenChange(visible, record.id)}
						>
							<Button
								// onClick={() => goPay(record)}
								type="primary"
								style={{
									background: 'linear-gradient(110deg,#ffc46b 0%, #ff9d2a 100%)',
									borderColor: 'transparent'
								}}
							>
								去付款
							</Button>
						</Dropdown>
					) : (
						<></>
					)}
				</Space>
			)
		},
		{
			width: 180,
			title: '剩余支付时间',
			dataIndex: 'payTime',
			render: (value, record) => (
				<div style={{ color: '#F03C3C' }}>{record?.orderStatus == 77 ? value : '--'}</div>
			)
		},
		{
			width: 120,
			title: '订单状态',
			dataIndex: 'orderStatus',
			render: value => (
				<div style={{ color: getOrderStatusColor(value), fontWeight: 'bold' }}>
					{/* {state?.dict?.order_status ? state?.dict?.order_status[value] : '--'} */}
					{dict?.order_status ? dict?.order_status[value] : '--'}
				</div>
			)
		},
		...(state?.orderType == 3
			? []
			: [
				{
					width: 190,
					title: '(本次)应付总金额(元)',
					dataIndex: 'nowPayableAmount',
					render: (value: any, record: TOrder) => (
						<div style={{ color: '#F1761C', fontWeight: 'bold', position: 'relative', height: '36px' }}>
							{value ? '￥' + value : !value && value === '' ? '--.--' : '暂无'}
							{!value || (value && value < record?.paymentAmount) ? (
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
								<></>
							)}
						</div>
					)
				}
			]),
		{
			width: 120,
			title: '订单号',
			dataIndex: 'code'
		},
		{
			width: 120,
			title: '产品线',
			dataIndex: 'productLine',
			render: value => (dict?.order_product_line ? dict?.order_product_line[value] : '')
		},
		{
			width: 220,
			title: '客户名称',
			dataIndex: 'customerName'
		}
	]
	console.log(state, dict)

	useEffect(() => {
		let data = deepCopy(tableData)
		data.map((v: any) => {
			v.payTime = payTime
			if (v.orderStatus == 77 && payTime == '00:00:00') {
				v.orderStatus = 84
			}
			return v
		})
		setTableData(data)
	}, [payTime])
	useEffect(() => {
		// console.log(location,localhost);
		getNowTime()

		return () => {
			clearInterval(time)
		}
	}, [])
	const getNowTime = async () => {
		try {
			let res: any = await getSystemTime()
			console.log(res)
			if (res.code === '00000') {
				if (state?.result?.success) {
					setTableData(state?.result?.orderList)

					if (state?.result?.payDeadLine) {
						fixTime(state?.result?.payDeadLine, res.data)
						systemTime = res.data
						time = setInterval(() => {
							systemTime += 1000
							fixTime(state?.result?.payDeadLine, systemTime)
						}, 1000)
					}
				}
			}
		} catch (error) {
			if (state?.result?.payDeadLine) {
				fixTime(state?.result?.payDeadLine, +new Date())
				time = setInterval(() => {
					fixTime(state?.result?.payDeadLine, +new Date())
				}, 1000)
			}
		}
	}
	// 去支付
	const goPay = (key: string, orderId: number) => {
		console.log(orderId)
		orderPaymentCreate({
			callbackType: 2,
			orderInfoId: orderId,
			selectedPaymentAccountType: key
		})
			.then((res: any) => {
				if (res.code == '00000' && res.data.createResult) {
					closePage()
					window.open(res.data?.preTradeUrl?.cashierUrlOfPC + '&ticket=' + res.data?.preTradeUrl?.ticket)
				}
			})
			.catch(err => {
				if (err?.response?.data?.popupType == 1) return

				setModal_obj({
					open: true,
					title: '操作失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '查看订单' },
					contTxt: {
						title: '跳转收银台',
						txt: err?.response?.data?.msg,
						warn: '操作失败，请检查！'
					},
					onOk: () => {
						setModal_obj({ open: false })
						reactBus.$emit('closeCurrentPage')
						navigate(toPath('/order-center/order/detail'), { state: { id: orderId } })
					}
				})
			})
	}
	// 订单详情
	const goDetail = (record: TOrder) => {
		reactBus.$emit('closeCurrentPage')

		navigate(toPath('/order-center/order/detail'), {
			state: {
				id: record.id
			}
		})
	}
	const fixTime = (mytime: string, nowTime: number) => {
		let nowDate = +new Date(nowTime)
		let lastDate = +new Date(mytime)
		let last = lastDate - nowDate
		console.log('last', last)

		if (last < 0) {
			// message.error('已经到截止时间')
			clearInterval(time)
			// navigate(toPath('/send-out-goods/send-order/detail'),{state:{id:state?.id}})
			setPayTime('00:00:00')

			return
		}

		let yu1 = last % (24 * 3600 * 1000)

		let hours = parseInt((yu1 / (3600 * 1000)).toString())
		let yu2 = yu1 % (3600 * 1000)

		let minutes = parseInt((yu2 / (60 * 1000)).toString())
		let yu3 = yu2 % (60 * 1000)

		let seconds = parseInt((yu3 / 1000).toString())
		setPayTime(
			`${hours >= 0 ? (hours > 9 ? hours : '0' + hours) + ':' : ''}${minutes >= 0 ? (minutes > 9 ? minutes : '0' + minutes) + ':' : ''
			}${seconds >= 0 ? (seconds > 9 ? seconds : '0' + seconds) : ''} `
		)
	}
	const closePage = () => {
		reactBus.$emit('closeCurrentPage')
		navigate(toPath('/order-center/order'))
	}
	return (
		<div>
			<div className={modules['pay-result']}>
				<Space direction="vertical" style={{ width: '100%', marginTop: '100px' }} align="center">
					<img
						style={{ width: '80px', height: '80px' }}
						src={icon1}
						alt=""
					/>
					<div style={{ fontSize: '16px', color: '#333', fontWeight: 'bold' }}>
						{getOrderType(state?.orderType)}{state?.isSave ? '暂存' : '提交'}成功
					</div>
					<Table
						columns={orderColumns}
						dataSource={tableData}
						rowKey={record => record?.id}
						pagination={false}
					></Table>
					{/* <div style={{ marginBottom: '28px' }}>订单已提交，请等待商家处理</div> */}
					<Button type="primary" style={{ marginTop: '28px' }} onClick={() => navigate(toPath('/'))}>
						返回商城
					</Button>
					{/* <div className={modules.order}>
						<div className={modules['order-item']}>
							<i>订单号：</i> <span>{result.orderInfoCode}</span>
						</div>
						<div className={modules['order-item']}>
							<i>客户名称：</i> <span>{state?.customerName}</span>
						</div>
						<div className={modules['order-item']}>
							<i>创建人：</i>
							<span>{state?.createdName}</span>
						</div>
						<div className={modules['order-item']} style={{ marginBottom: 0 }}>
							<i>订单金额：</i>
							<span className={modules.money}>
								￥{state?.frontendPaymentAmount} <i>元</i>
							</span>
						</div>
					</div> */}
					{/* <Space style={{ marginTop: '32px' }} size={16}>
						<Button
							style={{ borderColor: themeConfigToken.colorBorder, color: themeConfigToken.colorPrimary }}
						>
							查看发货单
						</Button>
						<Button type="primary">重新支付</Button>
					</Space> */}
				</Space>
			</div>
			<MyModal
				onCancel={() => {
					setModal_obj({ open: false })
				}}
				closable
				width={360}
				{...modal_obj}
			></MyModal>
		</div>
	)
}
