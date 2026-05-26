import { get, post, ACTIVITI_API, ORDER_CLIENT_API, STOCK_API } from '@/api/request'

// 查看收货地址的脱敏信息
export const getOrderInfoConsigneeDesensitizationInfo = (data: object) =>
	post(`${ORDER_CLIENT_API}/consigneeInfo/getOrderInfoConsigneeDesensitizationInfo`, { data })

// 排产数量
export const getscheduling = (data: object) => post(`${STOCK_API}/stock/scheduling/detail`, { data })

// 排产数量
export const singleStockAndSchedule = (data: object) => post(`${STOCK_API}/stock/singleStockAndSchedule`, { data })

//查看发货单审批相关表单数据
export const deliveryApproval = (data: { orderId?: number }) =>
	get(`${ORDER_CLIENT_API}/approval/deliveryApproval/${data.orderId}`)

// 办结任务
export const completeTask = (data: object) => post(`${ACTIVITI_API}/activitiFlow/completeTask`, { data })

// 查看发货单审批明细的库存数据
export const deliveryApprovalStock = (id: number | string) =>
	get(`${ORDER_CLIENT_API}/approval/deliveryApprovalStock/${id}`)

// 网批订单是否取消关联
export const isCancelWpOrderLink = (data: { deliveryType: string | number; wpOrderCodeList: string[] }) =>
	post(`${ORDER_CLIENT_API}/wp/orderInfo/isCancelWpOrderLink`, { data })
