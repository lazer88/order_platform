import React from '@shared/deps/react'
import { get, ORDER_CLIENT_API, post } from '../request'

const getApplicationPage = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/ltlPageList`, { data })

const getLessThanCarloadStatement = () =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getLessThanCarloadStatement`)

const getLtlInfo = (id: React.Key = 0) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getRedevelopmentLessThanCarload/${id}`)

const setApplicationCancel = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/cancelRedevelopment`, { data })

export { getApplicationPage, getLessThanCarloadStatement, getLtlInfo, setApplicationCancel }
