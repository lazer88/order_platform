import { get, ORDER_API, post } from '../request'

// 取消订单列表
export const orderInfoCancelApplyList = (data: object) => post(`${ORDER_API}/orderInfoCancelApply/pageList`, { data })

// 获取订单取消申请详情
export const getCancelOrderInfo = (cancelApplyId: number) => get(`${ORDER_API}/orderInfoCancelApply/getOrderInfoCancelApplyDetail/${cancelApplyId}`)

//订单取消审批
export const orderCancelCompleteTask = (data: object) => post(`${ORDER_API}/orderInfoCancelApply/orderCancelCompleteTask`, { data })