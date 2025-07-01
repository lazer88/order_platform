import {
    get,
    post,
    del,
    put,
    ORDER_CLIENT_API,
    FINANCE_API,
    TOOL_API,
    OPPTY_API,
    FINANCE_V2_API,
    CONSULT_API,
    COMMODITY_API
} from '@/api/request'
// 取消订单详情信息
export const getCancelOrderInfo = (id: number) => get(`${ORDER_CLIENT_API}/orderInfoCancelApply/getNewOrderInfoCancelApplyInfo`, { params: { orderInfoId: id } })

// 订单取消申请列表
export const getCancelOrderList = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoCancelApply/pageList`, { data })

// 提交与修改取消申请-新建页-提交取消申请
export const cancelOrderSubmit = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoCancelApply/submitOrderInfoCancelApply`, { data })

// 获取订单取消详情
export const getOrderInfoCancelApplyDetail = (id: number) => get(`${ORDER_CLIENT_API}/orderInfoCancelApply/getOrderInfoCancelApplyDetail/${id}`)

// 订单取消删除
export const delOrderCancelById = (id: number) => del(`${ORDER_CLIENT_API}/orderInfoCancelApply/cancelOrderDelete/${id}`)

// 修改取消申请回显
export const getEditOrderInfoCancelApplyDetail = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoCancelApply/changeOrderInfoCancelApplyDetail`, { data })

// 订单去修申请修改
export const editCancelOrder = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoCancelApply/changeOrderInfoCancelApply`, { data })

// 订单直接取消
export const checkOrderCancelDirectly = (orderId: number) => put(`${ORDER_CLIENT_API}/orderInfoCancelApply/orderCancel/${orderId}`)

// 订单取消审批
export const orderCancelCompleteTask = (data: object) => post(`${ORDER_CLIENT_API}/orderInfoCancelApply/orderCancelCompleteTask`, { data })