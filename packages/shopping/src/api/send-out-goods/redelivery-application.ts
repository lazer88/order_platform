import React from '@shared/deps/react'
import { ORDER_API, ORDER_CLIENT_API, get, post, put } from '../request'

const getApplicationPage = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/notLtlPageList`, { data })

// 删除
const setApplicationDelete = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/removeRedevelopment`, { data })

const getApplicationInfo = (id: React.Key) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/auditRedevelopmentDetail/${id}`)

const setTaskHandler = <T = any>(data: object) =>
	post<T>(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/deliveryInfoRedevelopmentCompleteTask`, { data })

const getRedevelopmentFailRecord = (id?: React.Key) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getRedevelopmentFailRecord/${id}`)

const getDeliveryTypeMethod = <T = any>() =>
	get<T>(`${ORDER_CLIENT_API}/orderDeliveryTypeConfig/getRedevelopmentValidDeliveryTypeMethod`)

const getMultiplePlacesUnloadWhiteLists = () =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getMultiplePlacesUnloadWhiteLists`)

// 查询车型规格
const getVehicleModelSpecificationInfo = <T = any>(id: number | string = 0) =>
	get<T>(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getRedevelopmentVehicleSpecifications/${id}`)

const getCommodityList = <T = any>(data: object) =>
	post<T>(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/selectRedevelopmentDetail`, { data })

const setDraftRedeliveryApplication = <T = any>(data: object) =>
	post<T>(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/saveDraftRedeliveryApplication`, { data })

const setSubmitRedeliveryApplication = <T = any>(data: object) =>
	post<T>(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/submitRedeliveryApplication`, { data })

const getRedeliveryApplicationInfoById = <T = any>(id: number | string = 0) =>
	get<T>(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/auditRedevelopmentDetail/${id}`)

// 查询打款账号
const getPaymentAccount = (scene: number = 0) => get(`${ORDER_API}/orderDeliveryPaymentAccount/list/${scene}`)

// 查询补差信息
const getPriceDifference = (id: number | string = 0) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getRedevelopmentCompensation/${id}`)

// 查询改发失败记录
const getRedevelopmentFailRecordById = (id: number | string = 0) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getRedevelopmentFailRecord/${id}`)

// 查询配车方案
const getVehicleAllocationPlan = (id: number | string = 0) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getRedevelopmentAllocateVehicle/${id}`)

// 上传打款证明
const setUploadPaymentProof = (data: object) =>
	post(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopmentPayment/uploadPaymentProof`, { data })

const getPaymentProofInfo = (id: number | string = 0) =>
	get(`${ORDER_CLIENT_API}/orderDeliveryInfoRedevelopment/getRedevelopmentPayment/${id}`)

export {
	getApplicationPage,
	setApplicationDelete,
	getApplicationInfo,
	setTaskHandler,
	getRedevelopmentFailRecord,
	getDeliveryTypeMethod,
	getMultiplePlacesUnloadWhiteLists,
	getCommodityList,
	setDraftRedeliveryApplication,
	setSubmitRedeliveryApplication,
	getRedeliveryApplicationInfoById,
	getPaymentAccount,
	getVehicleModelSpecificationInfo,
	getPriceDifference,
	getRedevelopmentFailRecordById,
	getVehicleAllocationPlan,
	setUploadPaymentProof,
	getPaymentProofInfo
}
