import React from '@shared/deps/react'
import { ORDER_API, get, post, put } from '../request'

const getApplicationPage = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoRedevelopment/notLtlPageList`, { data })

const getApplicationInfo = (id: React.Key) =>
	get(`${ORDER_API}/orderDeliveryInfoRedevelopment/updateRedevelopmentDetail/${id}`)

const setTaskHandler = <T = any>(data: object) =>
	post<T>(`${ORDER_API}/orderDeliveryInfoRedevelopment/deliveryInfoRedevelopmentCompleteTask`, { data })

const getRedevelopmentFailRecord = (id?: React.Key) =>
	get(`${ORDER_API}/orderDeliveryInfoRedevelopment/getRedevelopmentFailRecord/${id}`)

// 查询车型规格
const getVehicleModelSpecificationInfo = <T = any>(id: number | string = 0) =>
	get<T>(`${ORDER_API}/orderDeliveryInfoRedevelopment/getRedevelopmentVehicleSpecifications/${id}`)

const getRedeliveryApplicationInfoById = <T = any>(id: number | string = 0) =>
	get<T>(`${ORDER_API}/orderDeliveryInfoRedevelopment/updateRedevelopmentDetail/${id}`)

// 查询改发失败记录
const getRedevelopmentFailRecordById = (id: number | string = 0) =>
	get(`${ORDER_API}/orderDeliveryInfoRedevelopment/getRedevelopmentFailRecord/${id}`)

// 查询补差信息
const getPriceDifference = (id: number | string = 0) =>
	get(`${ORDER_API}/orderDeliveryInfoRedevelopment/getRedevelopmentCompensation/${id}`)

// 查询打款账号
const getPaymentAccount = (scene: number = 0) =>
	get(`/gree-business-order-order/order-api/v1/orderDeliveryPaymentAccount/list/${scene}`)

// 查询配车方案
const getVehicleAllocationPlan = (id: number | string = 0) =>
	get(`${ORDER_API}/orderDeliveryInfoRedevelopment/getRedevelopmentAllocateVehicle/${id}`)

// 查询最新发货信息
const getNewDeliveryInfo = <T = any>(data: object) =>
	post<T>(`${ORDER_API}/orderDeliveryInfoRedevelopment/latestDeliveryPlanItemCommodityQuery`, { data })

// 查询打款信息
const getPaymentProofInfo = (id: number | string = 0) =>
	get(`${ORDER_API}/orderDeliveryInfoRedevelopment/getRedevelopmentPayment/${id}`)

// 上传发票
const setUploadInvoice = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoRedevelopmentPayment/uploadInvoice`, { data })

const getRedeliveryApplicationReject = (data: object) =>
	post(`${ORDER_API}/orderDeliveryInfoRedevelopment/redevelopmentReject`, { data })

export {
	getApplicationPage,
	getApplicationInfo,
	setTaskHandler,
	getRedevelopmentFailRecord,
	getVehicleModelSpecificationInfo,
	getRedeliveryApplicationInfoById,
	getRedevelopmentFailRecordById,
	getPaymentAccount,
	getPriceDifference,
	getVehicleAllocationPlan,
	getNewDeliveryInfo,
	getPaymentProofInfo,
	setUploadInvoice,
	getRedeliveryApplicationReject
}
