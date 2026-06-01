import useNavigate from '@/hooks/use-navigate'
import useLocation from '@/hooks/use-location'
import { Button, Table, message, Descriptions, Alert, Typography, Space, Row, Col, Dropdown } from '@shared/deps/antd'
import { BASE_PATH, toPath, stripPath } from '@/const'
import { getBtnJurisdiction, getDictDetails, showStringByLength } from '@/utils/common'
import { Navigate } from 'react-router-dom'
import finsihPic from '@/assets/images/icons/finish.png'
import modules from './index.module.scss'
import { useEffect, useState } from '@shared/deps/react'
import dayjs from '@shared/deps/dayjs'
import { orederStatusColor } from '@/views/order-center/order/detail/components/head'
import { getDeliveryPaymentAccountTypeList, getVerifyPayment } from '@/api/send-out-goods/send-order/add'
import { getSystemTime } from '@/api/order/detail'
import { ExclamationCircleOutlined } from '@ant-design/icons'
import store from '@/store'
import { useSetState } from '@shared/deps/ahooks'
import MyModal, { ModalState } from '@/views/order-center/order/components/my-modal'
import { getFailType } from '@/views/order-center/order/detail/const'
import { sendOrderPaymentCreate } from '@/api/send-out-goods/send-order'
import reactBus from '@/utils/react-bus'
import { ObjectMapStructure } from '@/utils/dict.handler'
import Template from '@/components/template'

const dict = await getDictDetails(
	'commodity_product_line_value,order_delivery_status,finance_wallet_account_type',
	false,
	ObjectMapStructure
)

let time: any = null
let systemTime: number
const { APP_ENV } = store.getState().counter

const Index = () => {
	const navigate = useNavigate()
	const { state } = useLocation()
	const [successInfo, setSuccessInfo] = useState<{
		oddNum: string
		deliveryStatus: number
		productLine: string
		customerName: string
		payableAmount: number
		time: number
		id: number
		isLastPayNode: boolean
	}>({
		oddNum: '',
		deliveryStatus: 0,
		productLine: '',
		customerName: '',
		payableAmount: 0,
		time: 0,
		id: 0,
		isLastPayNode: false
	})
	const [payTime, setPayTime] = useState('')
	const [menuItems, setMenuItems] = useState([])
	const [modal_obj, setModal_obj] = useSetState<ModalState>({
		title: '',
		open: false,
		loading: false,
		contTxt: undefined,
		children: <></>
	})
	const labeyStyle = {
		minWidth: '120px',
		justifyContent: 'flex-end',
		color: '#9D9D9D'
	}

	useEffect(() => {
		if (state?.oddNum) {
			setSuccessInfo({ ...state })
		}
	}, [state?.oddNum])

	useEffect(() => {
		getNowTime()
		return () => clearInterval(time)
	}, [])

	// 获取服务器时间
	const getNowTime = async () => {
		try {
			let res: any = await getSystemTime()
			console.log(res)
			if (res.code === '00000') {
				if (state?.time) {
					fixTime(state?.time, res.data)
					systemTime = res.data
					time = setInterval(() => {
						systemTime += 1000
						fixTime(state?.time, systemTime)
					}, 1000)
				}
			}
		} catch (error) {
			if (state?.time) {
				fixTime(state?.time, +new Date())
				time = setInterval(() => {
					fixTime(state?.time, +new Date())
				}, 1000)
			}
		}
	}

	const fixTime = (mytime: string, nowTime: number) => {
		let nowDate = +new Date(nowTime)
		let lastDate = +new Date(mytime || state?.time)
		let last = lastDate - nowDate
		if (last < 0) {
			// message.error('已经到截止时间')
			clearInterval(time)
			// navigate('/send-out-goods/send-order/detail', {state:{id:state?.id}})
			setPayTime('00:00:00')
			return
		}
		// let tian = last / (24 * 3600 * 1000)
		let yu1 = last % (24 * 3600 * 1000)

		let hours = parseInt((yu1 / (3600 * 1000)).toString())
		let yu2 = yu1 % (3600 * 1000)

		let minutes = parseInt((yu2 / (60 * 1000)).toString())
		let yu3 = yu2 % (60 * 1000)

		let seconds = parseInt((yu3 / 1000).toString())
		setPayTime(
			`${hours >= 0 ? (hours > 9 ? hours : '0' + hours) + ':' : ''}${
				minutes >= 0 ? (minutes > 9 ? minutes : '0' + minutes) + ':' : ''
			}${seconds >= 0 ? (seconds > 9 ? seconds : '0' + seconds) : ''} `
		)
	}
	const goPay = (key: string) => {
		console.log('去支付')

		sendOrderPaymentCreate({
			callbackType: 2,
			orderDeliveryInfoId: successInfo.id,
			selectedPaymentAccountType: key
		})
			.then((res: any) => {
				if (res.code == '00000' && res.data.createResult) {
					window.open(res.data?.preTradeUrl?.cashierUrlOfPC + '&ticket=' + res.data?.preTradeUrl?.ticket)
					closePage()
				}
			})
			.catch(err => {
				console.log(err)
				if (err?.response?.data?.popupType == 1) return

				setModal_obj({
					open: true,
					title: '操作失败',
					closeButtonProps: { show: false },
					okButtonProps: { value: '查看发货单' },
					contTxt: {
						title: '跳转收银台',
						txt: err?.response?.data?.msg,
						warn: '操作失败，请检查！'
					},
					onOk: () => {
						navigate('/send-out-goods/send-order/detail', { state: { id: successInfo.id } })
					}
				})
			})
	}

	const closePage = () => {
		reactBus.$emit('closeCurrentPage')
		navigate('/send-out-goods/send-order')
	}

	const handleClickDropMenu = (key: string) => {
		goPay(key)
	}

	const onOpenChange = (visible: boolean) => {
		if (visible) {
			getDeliveryPaymentAccountTypeList(successInfo?.id).then(({ data }) => {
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
		<div style={{ height: '100%', display: 'flex', alignItems: 'center' }}>
			<div className={modules.layout}>
				<img src={finsihPic} style={{ marginBottom: '16px' }} />
				<b style={{ marginBottom: '16px' }}>发货单提交成功</b>
				<div className={modules.descriptions}>
					<Descriptions column={1}>
                        <Descriptions.Item label="发货单号" styles={{ label: labeyStyle }}>
							{successInfo.oddNum}
						</Descriptions.Item>
						<Descriptions.Item
							label="发货单状态"
							styles={{ label: labeyStyle, content: { color: orederStatusColor(successInfo.deliveryStatus) } }}
						>
							{dict.order_delivery_status[successInfo.deliveryStatus]}
						</Descriptions.Item>
						<Descriptions.Item label="产品线" styles={{ label: labeyStyle }}>
							{dict.commodity_product_line_value[successInfo.productLine]}
						</Descriptions.Item>
						<Descriptions.Item label="客户名称" styles={{ label: labeyStyle }}>
							{showStringByLength(successInfo.customerName, 12)}
						</Descriptions.Item>
						{successInfo.deliveryStatus == 77 && (
							<Descriptions.Item
                                label="应付总金额"
                                styles={{ label: labeyStyle, content: { display: 'flex', alignItems: 'center' } }}
							>
								<span style={{ color: '#F1761C', fontSize: 20 }}>
									￥{successInfo.payableAmount === null ? '--.--' : successInfo.payableAmount}
								</span>
								{successInfo.isLastPayNode === false && (
									<span style={{ color: '#FF0000', marginLeft: '16px' }}>
										<ExclamationCircleOutlined style={{ color: '#FF0000', marginRight: '4px' }} />
										未付金额在后续环节支付
									</span>
								)}
								<Template open={getBtnJurisdiction('/send-out-goods/send-order/pay')}>
									<Dropdown
										menu={{ items: menuItems, onClick: v => handleClickDropMenu(v.key) }}
										onOpenChange={visible => onOpenChange(visible)}
									>
										<Button className={modules.bth}>去付款</Button>
									</Dropdown>
								</Template>
							</Descriptions.Item>
						)}
						{successInfo.deliveryStatus == 77 && (
							<Descriptions.Item label="剩余支付时间" styles={{ label: labeyStyle }}>
								{payTime}
							</Descriptions.Item>
						)}
					</Descriptions>
				</div>
				<Space>
					<Button type="primary" onClick={() => navigate('/send-out-goods/send-order')} ghost>
						继续申请发货
					</Button>
					<Button
						type="primary"
						ghost
						onClick={() => {
							navigate('/send-out-goods/send-order/detail', {
								state: { id: successInfo.id }
							})
						}}
					>
						查看发货单
					</Button>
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

export default Index
