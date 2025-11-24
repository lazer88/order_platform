import { get, ORDER_CLIENT_API, post } from '@/api/request'
import { IListResponseData } from '@/interface/api'
import {
	IDeliveryCancelApplyInfo,
	IDeliveryCancelApplyListItem,
	IDeliveryCancelApplyResult,
    IOrderDeliveryCancelApplyDetail
} from '@/interface/send-out-goods/cancel-delivery'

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
	post<IDeliveryCancelApplyResult>(`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/submitDeliveryInfoCancelApply`, {
		data
	})

// 获取发货单取消记录列表
export const getDeliveryCancelList = (data: any) =>
	post<IListResponseData<IDeliveryCancelApplyListItem[]>>(
		`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/pageList`,
		{
			data
		}
	)

// 获取发货单取消记录详情
export const getDeliveryCancelApplyDetail = (orderDeliveryInfoCancelId: number) =>
	get<IOrderDeliveryCancelApplyDetail>(
		`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/getOrderDeliveryInfoCancelDetail/${orderDeliveryInfoCancelId}`
	)

    // 发货单审批办结
export const applyCancelDeliveryCompleteTask = (data: any) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/orderDeliveryInfoCancelApplyCompleteTask`, {
		data
	})

// 获取发货单id获取取消审批单详情
export const getDeliveryCancelApplyDetailByDeliveryId = (orderDeliveryInfoId: number) =>
	get<IOrderDeliveryCancelApplyDetail>(
		`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/getCancelDetailByOrderDeliveryInfoId/${orderDeliveryInfoId}`
	)

export const payDeliveryCancelApply = (id: any) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoCancelApply/pay/${id}`)