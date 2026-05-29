import React, { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { BASE_PATH, toPath, stripPath } from '@/const'
import modules from './index.module.scss'
import { EyeInvisibleOutlined, EyeTwoTone, PayCircleOutlined } from '@ant-design/icons'
import { Button, Input, Radio, RadioChangeEvent, Space, message } from '@shared/deps/antd'
import ScrollBar from 'react-custom-scrollbars'
import { useLocation, useNavigate } from 'react-router-dom'
import { getAccountList, getToPayResponse, orderPay, paymentSendOrder } from '@/api/finance'
import { useSetState } from '@shared/deps/ahooks'
import { deepCopy, getDictDetails, toPrice } from '@/utils/common'
import reactBus from '@/utils/react-bus'
import Header from '@/components/layouts/components/header'
import { JSEncrypt } from '@shared/deps'
import modules2 from '@/components/layouts/style.module.scss'
import { getSystemTime } from '@/api/order/detail'
import { ObjectMapStructure } from '@/utils/dict.handler'

const dict = await getDictDetails('finance_wallet_account_type,', false, ObjectMapStructure)
console.log(dict)
let time: any = null
let systemTime: number
// 密码加密
const /* 公钥 */ publicKey = `MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCa2OvmC0NrjT3lSctow1A2zGeo/+LFIgEhQ/TLsmUT5RwJO9r9KzAWkK+Y/YSicVtWbMtJiDiKi0/eA25w7eU/txNnRQCWAnnB8bTVR7rIt15NbqkCzVo39Qh7AiHPvo7acCMWh+t2AuE7f0sqxSs308R/0OtSSziiaGUn2cZNiwIDAQAB`
const setEncrypt = (e: string) => {
	const jsencrypt = new JSEncrypt()
	jsencrypt.setPublicKey(publicKey)
	return jsencrypt.encrypt(e)
}
// state的type 1代表订单过来的支付，2 代表发货单
export default function index() {
	const [payAccountId, setPayAccountId] = useState(1)
	const { state }: any = useLocation()
	const navigate: any = useNavigate()
	const [pwd, setPwd] = useState('')
	const [loading, setLoading] = useState(false)

	const [accountData, setAccountData] = useSetState<{
		businessCode: string
		walletId: string
		accountList: { accountId: string; accountStatus: string; accountType: string; balanceAmt: string }[]
	}>({
		businessCode: '',
		walletId: '',
		accountList: []
	})
	console.log(state)
	const [payTime, setPayTime] = useState('')
	const [payData, setPayData] = useState<{ payableAmount: string }>()
	const onChange = (e: RadioChangeEvent) => {
		console.log(e)
		setPayAccountId(e.target.value)
	}
	// 发货单支付
	const goResult = async () => {
		if (!pwd) return message.error('请输入支付密码')
		// navigate(toPath('/finance/cash-desk/pay-result'))
		setLoading(true)

		try {
			let res: any = await paymentSendOrder({
				bizOrderNo: accountData.businessCode,
				fromPrimaryAccountId: accountData.walletId,
				fromSecondaryAccountId: payAccountId,
				payCipher: setEncrypt(pwd),
				paymentMethod: 1
			})
			console.log(res)
			setLoading(false)

			if (res.code === '00000') {
				message.success('支付成功！')
				let myState = deepCopy(state)
				closePage()
				navigate(toPath('/finance/cash-desk/pay-result'), { state: myState, money: payData?.payableAmount })
			}
		} catch (error: any) {
			setLoading(false)
			console.log(error)
			navigate(toPath('/finance/cash-desk/pay-result'), { state: { ...state, ...error?.response?.data } })
		}
	}
	// 订单支付
	const goOrderPay = async () => {
		if (!pwd) return message.error('请输入支付密码')
		setLoading(true)
		try {
			let res: any = await orderPay({
				bizOrderNo: accountData.businessCode,
				fromPrimaryAccountId: accountData.walletId,
				fromSecondaryAccountId: payAccountId,
				payCipher: setEncrypt(pwd),
				paymentAmount: payData?.payableAmount ? fixMoney(payData?.payableAmount) : null,
				paymentMethod: 1
			})
			console.log(res)
			setLoading(false)

			if (res.code === '00000') {
				message.success('支付成功！')
				let myState = deepCopy(state)
				closePage()
				navigate(toPath('/finance/cash-desk/pay-result'), { state: { ...myState, money: payData?.payableAmount } })
			}
		} catch (error: any) {
			setLoading(false)
			console.log(error)
			if (!error.response) {
				navigate(toPath('/finance/cash-desk/pay-result'), { state: { ...state, ...error } })
			} else {
				navigate(toPath('/finance/cash-desk/pay-result'), { state: { ...state, ...error?.response?.data } })
			}
		}
	}

	useEffect(() => {
		getNowTime()
		getCashDeskDetail()
		return () => {
			clearInterval(time)
		}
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
	const getCashDeskDetail = async () => {
		let res: any = await getToPayResponse({ id: state?.id, type: state?.type })
		console.log(res)
		if (res.code === '00000') {
			setPayData(res.data)
			getAccountData(res.data)
		}
	}
	const getAccountData = async (data: any) => {
		console.log(data)
		let res: any = await getAccountList({
			businessCode: data?.code,
			businessId: data?.channelOutletsId || data?.customerArchivesId,
			businessType: data?.customerSource ? data?.customerSource : data?.channelOutletsId ? 1 : 2 // 如果有返回的客户来源直接取客户来源，如果没有就判断channelOutletsId
		})
		console.log(res)
		if (res.code === '00000') {
			setAccountData(res.data)
			if (res.data?.accountList?.length) {
				setPayAccountId(res.data?.accountList[0].accountId)
			}
		}
	}
	// 获取密码
	const getPwdValue = (e: ChangeEvent<HTMLInputElement>) => {
		console.log(e.target.value)
		setPwd(e.target.value)
	}
	const closePage = () => {
		clearInterval(time)

		reactBus.$emit('closeCurrentPage')
	}
	// 放弃支付
	const giveupPay = () => {
		clearInterval(time)

		if (state?.type == 1) {
			navigate(toPath('/order-center/order/detail'), { state: { id: state?.id } })
		} else {
			navigate(toPath('/send-out-goods/send-order/detail'), { state: { id: state?.id } })
		}
	}
	const fixTime = (mytime: string, nowTime: number) => {
		let nowDate = +new Date(nowTime)
		let lastDate = +new Date(mytime || state?.time)
		let last = lastDate - nowDate
		if (last < 0) {
			// message.error('已经到截止时间')
			clearInterval(time)
			// navigate(toPath('/send-out-goods/send-order/detail'),{state:{id:state?.id}})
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
	const fixMoney = (val: string | number) => {
		return Math.round(Number(val) * 100) / 100
	}
	return (
		<div className={modules['cash-desk']}>
			<Header hideCart={true} hidePurchase className={modules2['header']} />
			<div className={modules['cash-desk-title']}>收银台</div>
			<ScrollBar autoHide style={{ width: 'calc(100% - 10px)', height: 'calc(100vh - 252px)' }}>
				<div className={modules.chooseBox}>
					<div style={{ color: '#333' }}>
						{state?.type == 1 ? '订单' : '发货单'}提交成功，请在{' '}
						<span style={{ fontSize: '20px', color: '#F03C3C' }}>{payTime}</span>
						内完成支付
					</div>
					<div>
						{state?.type == 1 ? '订单' : '发货单'}号：<span>{state?.oddNum}</span>
					</div>
					<div>
						待支付金额：
						<span style={{ color: '#F1761C', fontSize: '24px' }}>
							￥{payData?.payableAmount ? toPrice(Number(payData?.payableAmount)) : '--.--'}
						</span>
					</div>
					<div>请选择支付方式</div>
					<Radio.Group className={'pay-way'} onChange={onChange} disabled={loading} value={payAccountId}>
						<Space direction="vertical" style={{ width: '100%' }}>
							{accountData?.accountList?.map(item => {
								return (
									<Radio value={item.accountId} key={item.accountId}>
										<div className="pay-item">
											<span>{dict?.finance_wallet_account_type[item.accountType]}</span>
											<span>
												可用余额：<i>￥{item.balanceAmt}</i>
											</span>
										</div>
									</Radio>
								)
							})}
						</Space>
					</Radio.Group>
				</div>
			</ScrollBar>

			<div className={modules.pay}>
				<div className={modules.handle}>
					<p>请输入支付密码</p>
					<Space style={{ width: '100%', justifyContent: 'space-between' }}>
						<Input.Password
							style={{ width: '460px', height: '56px', fontSize: '24px' }}
							max={10}
							onChange={getPwdValue}
							iconRender={visible => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
						/>
						<Button
							onClick={state?.type == 1 ? goOrderPay : goResult}
							loading={loading}
							style={{
								width: '460px',
								backgroundColor: '#ffbb5d',
								color: '#fff',
								height: '56px',
								fontSize: '20px'
							}}
						>
							<PayCircleOutlined />
							立即支付
						</Button>
					</Space>
				</div>
				<Button type="text" disabled={loading} onClick={giveupPay} className={modules.giveUp}>
					放弃支付
				</Button>
			</div>
		</div>
	)
}
