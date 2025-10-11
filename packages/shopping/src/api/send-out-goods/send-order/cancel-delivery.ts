import { get, ORDER_CLIENT_API, post } from '@/api/request'
import { IDeliveryCancelApplyInfo } from '@/interface/send-out-goods/cancel-delivery'

// 获取发货单取消记录
export const getDeliveryCancelRecord = (orderDeliveryInfoId: number) =>
	get(`${ORDER_CLIENT_API}/deliveryInfo/cancelRecord/${orderDeliveryInfoId}`)

// 获取发货单取消新建页商品信息
export const getDeliveryCancelApplyInfo = (orderDeliveryInfoId: number) =>
	get<IDeliveryCancelApplyInfo>(
		`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/getNewOrderDeliveryInfoCancelApplyInfo?orderDeliveryInfoId=${orderDeliveryInfoId}`
	)

// 获取发货单取消记录详情
export const getDeliveryCancelApplyRecord = (orderDeliveryInfoId: number) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/getOrderDeliveryInfoCancelApplyRecord/${orderDeliveryInfoId}`)

// 提交发货单取消
export const submitDeliveryCancelApply = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/submitDeliveryInfoCancelApply`, {
		data
	})
