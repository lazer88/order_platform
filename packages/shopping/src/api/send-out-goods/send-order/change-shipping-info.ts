import { ORDER_CLIENT_API, get, post } from '@/api/request'

const getChangeShippingInfo = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/redeliveryApplicationDetail/${id}`)

const setChangeShippingInfo = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/submitRedeliveryApplication`, { data })

const getChangeShippingUpdateInfo = (id: number) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/updateRedevelopmentDetail/${id}`)

const setChangeShippingUpdateInfo = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/updateRedeliveryApplication`, { data })

export { getChangeShippingInfo, setChangeShippingInfo, getChangeShippingUpdateInfo, setChangeShippingUpdateInfo }
