import { get, ORDER_API } from '@/api/request'

// 获取发货单取消记录
export const getDeliveryCancelRecord = (orderDeliveryInfoId: number) =>
	get(`${ORDER_API}/orderDeliveryInfoCancelApply/getOrderDeliveryInfoCancelApplyRecord/${orderDeliveryInfoId}`)
