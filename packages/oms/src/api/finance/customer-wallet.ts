import { get, post, put, FINANCE_API, CHANNEL_API, CUSTOMER_API } from '@/api/request'

// 客户钱包账户-分页查询
export const getWalletList = (data: object) => post(`${FINANCE_API}/financeWalletAccount/page`, { data })

//  获取渠道网点数据
export const getChannelList = (data: object) => post(`${CHANNEL_API}/channelOutletsQuery/gree/dealers`, { data })

//  【格力】所有的甲方客户
export const getCustomerList = (data: object) => post(`${CUSTOMER_API}/customer/gree/page`, { data })

// 客户钱包账户-分页查询
export const createWallet = (data: object) => post(`${FINANCE_API}/financeWalletAccount/create`, { data })

// 客户钱包账户-获取已被添加的客户ID集合
export const getExitCustomer = (data: object) =>
	post(`${FINANCE_API}/financeWalletAccount/customers/added/ids`, { data })

//  客户钱包账户-查看-管理端
export const getWalletDetails = (id: number) => get(`${FINANCE_API}/financeWalletAccount/detail/${id}`)

// 客户钱包账户-获取跳转财务中台页面的凭证
export const getFinanceToken = (data: any) =>
	post(`${FINANCE_API}/financeWalletAccount/goAccountPage/token`, { data })

// 客户钱包账户-配置(修改可开账户类型)
export const configWallet = (data: any) => put(`${FINANCE_API}/financeWalletAccount/account-types`, { data })

// 钱包账户开通
export const openAccount = (data: object) => post(`${FINANCE_API}/financeWalletAccount/accountActivate`, { data })

// 客户钱包账户-登陆钱包-完整url
export const getFinanceUrl = (data: any) =>
	post(`${FINANCE_API}/financeWalletAccount/manager/goAccountPage/fullUrl`, { data })
