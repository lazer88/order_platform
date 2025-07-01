import { get, post, put, ORDER_API } from '@/api/request'

// 订单列表
export const getOrderPage = (data: object) => post(`${ORDER_API}/orderInfo/page`, { data })

// 二类订单管理
export const secondCategoryOrderInfoPage = (data: object) => post(`${ORDER_API}/orderInfo/secondCategoryOrderInfoPage`, { data })
