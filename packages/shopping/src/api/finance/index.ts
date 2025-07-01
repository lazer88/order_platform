import { get, post, del, ORDER_CLIENT_API, FINANCE_API } from '@/api/request'

// 钱包列表
export const getWalletList = () => get(`${FINANCE_API}/financeWalletAccount/accounts/available`)

// 收银台信息 orderInfo/getToPayResponseById/{id}/{type}
export const getToPayResponse = (params: { id: number; type: number }) =>
	get(`${ORDER_CLIENT_API}/orderInfo/getToPayResponseById/${params.id}/${params.type}`)

// 获取账户余额
export const getAccountList = (data: object) => post(`${FINANCE_API}/financeWalletAccount/listAccountBalance`, { data })

// 发货单支付 orderDeliveryPaymentRecords/initiatePayment
export const paymentSendOrder = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryPaymentRecords/initiatePayment`, { data })

// 客户钱包账户-获取跳转财务中台页面的凭证
export const getJumpToken = (data: object) =>
	post(`${FINANCE_API}/financeWalletAccount/goAccountPage/fullUrl`, { data })

// 订单支付 orderPayment/orderPay
export const orderPay = (data: object) => post(`${ORDER_CLIENT_API}/orderPayment/orderPay`, { data })

// 客户钱包账户开通
export const openAccount = (data: object) => post(`${FINANCE_API}/financeWalletAccount/accountActivate`, { data })
