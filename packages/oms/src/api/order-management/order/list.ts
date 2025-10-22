import { get, post, put, ORDER_API } from '@/api/request'

// 订单列表
export const getOrderPage = (data: object) => post(`${ORDER_API}/orderInfo/page`, { data })

// 二类订单管理
export const secondCategoryOrderInfoPage = (data: object) => post(`${ORDER_API}/orderInfo/secondCategoryOrderInfoPage`, { data })

// 维护排产信息-订单分页列表
export const getPageListProductionInfo = (data: object) => post(`${ORDER_API}/orderInfoLine/pageListProductionInfo`, { data })

//维护排产信息-更新排产信息
export const updateProductionInfo = (data: object) => post(`${ORDER_API}/orderInfoLine/updateProductionInfo`, { data })