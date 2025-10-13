import { get, ORDER_API, post } from '@/api/request'
import { IListResponseData } from '@/interface/api'
import {
	IDeliveryCancelApplyListItem,
	IOrderDeliveryCancelApplyDetail
} from '@/interface/send-out-goods/cancel-delivery'

// 获取发货单取消记录
export const getDeliveryCancelRecord = (orderDeliveryInfoId: number) =>
	get(`${ORDER_API}/orderDeliveryInfoCancelApply/getOrderDeliveryInfoCancelApplyRecord/${orderDeliveryInfoId}`)

// 获取发货单取消记录列表
export const getDeliveryCancelList = (data: any) =>
	post<IListResponseData<IDeliveryCancelApplyListItem[]>>(`${ORDER_API}/orderDeliveryInfoCancelApply/pageList`, {
		data
	})

// 获取发货单取消记录详情
export const getDeliveryCancelApplyDetail = (orderDeliveryInfoCancelId: number) =>
	get<IOrderDeliveryCancelApplyDetail>(
		`${ORDER_API}/orderDeliveryInfoCancelApply/getOrderDeliveryInfoCancelDetail/${orderDeliveryInfoCancelId}`
	)

// 发货单审批办结
export const applyCancelDeliveryCompleteTask = (data: any) =>
	post(`${ORDER_API}/orderDeliveryInfoCancelApply/orderDeliveryInfoCancelApplyCompleteTask`, {
		data
	})

// 获取发货单id获取取消审批单详情
export const getDeliveryCancelApplyDetailByDeliveryId = (orderDeliveryInfoId: number) =>
	get<IOrderDeliveryCancelApplyDetail>(
		`${ORDER_API}/orderDeliveryInfoCancelApply/getCancelDetailByOrderDeliveryInfoId/${orderDeliveryInfoId}`
	)
