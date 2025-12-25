import { CHANNEL_API_V2, COMMODITY_API, get, ORDER_ADMIN_API, post } from '../request'
// 分页列表
export const getMerchantList = (data: object) => post(`${ORDER_ADMIN_API}/orderMerchantPickupRecord/page`, { data })

// 导出
export const exportMerchantData = (data: object) =>
	post(`${ORDER_ADMIN_API}/orderMerchantPickupRecord/export`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'blob'
	})

// 销售公司列表
export const getlistSaleCompanies = () => get(`${CHANNEL_API_V2}/channelOutletsQuery/listSaleCompanies`)

// 获取所有类目树
export const getCategoryTree = <T = any>() => get<T>(`${COMMODITY_API}/commodityCategory/getCategoryTree`)
