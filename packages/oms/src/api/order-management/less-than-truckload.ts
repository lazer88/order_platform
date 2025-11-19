import { get, ORDER_API, post } from '../request'

const getApplicationPage = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoRedevelopmentLtl/ltlPageList`, { data })

const setApplicationCancel = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoRedevelopment/cancelRedevelopment`, { data })

const getLtlInfo = (id: React.Key = 0) =>
	get(`${ORDER_API}/orderDeliveryInfoRedevelopment/getRedevelopmentLessThanCarload/${id}`)

const setTaskHandler = <T = any>(data: object) =>
	post<T>(`${ORDER_API}/orderDeliveryInfoRedevelopment/deliveryInfoRedevelopmentCompleteTask`, { data })

// 补充物流单号
const setReplyLogisticsInfo = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoRedevelopmentLtl/supplyLogisticsNumber`, { data })

const setLtlReject = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoRedevelopmentLtl/ltlRedevelopmentReject`, { data })

export { getApplicationPage, setApplicationCancel, getLtlInfo, setTaskHandler, setReplyLogisticsInfo, setLtlReject }
