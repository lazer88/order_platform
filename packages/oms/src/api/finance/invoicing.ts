import { CancelToken } from 'axios'
import { FINANCE_API, ORDER_API, get, post, put, del, ADMIN_API } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeInvoiceApplicationManager/page`, { data })

const getApplicationPage = (data: object) =>
	post(`${FINANCE_API}/financeInvoiceApplicationManager/application/page`, { data })

const getInvoiceInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/information`, { params })

const getInvoiceOfCommodityInfo = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/items/${id}`)

const getInvoiceOfCustomerInfo = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/summary/${id}`)

const getInvoicingApprovalInfo = (id: string | number) =>
	get(`${FINANCE_API}/financeInvoiceApplicationManager/approval/summary/${id}`)

const getInvoicingApprovalCenterInfo = (id: string | number) =>
	get(`${FINANCE_API}/financeInvoiceApplicationManager/approvalCenter/summary/${id}`)

const getInvoiceApprovalInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/approval/information`, { params })

const getInvoiceApprovalCenterInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/approvalCenter/information`, { params })

const getInvoiceOfCommodityApprovalInfo = <T = any>(id: string | number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/approval/items/${id}`)

const getInvoiceOfCommodityApprovalCenterInfo = <T = any>(id: string | number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/approvalCenter/items/${id}`)

const getInvoiceFiles = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/getInvoiceUrlSuffixType`, { params })

const getInvoiceDownload = (params: object) =>
	get(`${FINANCE_API}/financeInvoiceApplicationManager/downloadFmsInvoiceFile`, { params, responseType: 'blob' })

// 根据发货单ID获取其对应的退补单信息（适用于开票申请-审批页）
const getRefundAdjustmentByDeliveryId = <T = any>(params: object) =>
	get<T>(`${ORDER_API}/refundSupplement/getRefundSupplementInfoForInvoiceApplicationApproval`, { params })

// 根据发货单ID获取退补场景的交易账单
const getTransactionBillByDeliveryId = <T = any>(params: object) =>
	get<T>(`${ORDER_API}/paymentRecords/getRefundSupplementSceneTradeBillByDeliveryInfoId`, { params })

const getInvoiceExport = (data: object) =>
	post(`${FINANCE_API}/financeInvoiceApplicationManager/export`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

// 根据用户获取渠道监管列表
const getChannelListByUser = <T = any>() => get<T>(`${ADMIN_API}/channelSupervise/getListForCurrentUser`)

// 获取用于开票的商品列表
const getCommodityListForInvoice = <T = any>(data: object) =>
	post<T>(`${ORDER_API}/deliveryInfoDetail/getDeliveryInfoAndDeliveryDetailPageForInvoice`, { data })

// 根据渠道id查询对应渠道网点下【岗位=发票接收岗】账户列表
const getInvoiceReceiveAccountListByChannelId = <T = any>(params: object) =>
	get<T>(`${ADMIN_API}/users/getUserListByChannelId`, { params })

// 根据渠道id查询对应渠道网点下默认发票信息
const getDefaultInvoiceInfoByChannelId = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoice/getDefaultInvoiceForApplication`, { params })

// 根据渠道id查询对应渠道网点下发票信息列表
const getInvoiceInfoListByChannelId = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoice/listInvoiceForApplication`, { params })

const getInvoiceInfoById = <T = any>(invoiceId: number) =>
	get<T>(`${FINANCE_API}/financeInvoice/getInvoiceDetail`, { params: { invoiceId } })

const setCreateInvoice = (data: object) => post(`${FINANCE_API}/financeInvoice/createInvoice`, { data })

const setUpdateInvoice = (data: object) => put(`${FINANCE_API}/financeInvoice/updateInvoice`, { data })

const setCreateOrderInvoice = <T = any>(data: object) =>
	post<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/create`, { data })

const setUpdateOrderInvoice = <T = any>(data: object) =>
	put<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/update`, { data })

const getApplicationInfoById = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/summary/${id}`)

const getApplicationInfoUpdateById = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/summary/update/${id}`)

const getApplicationInvoiceInfoById = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/information`, {
		params: { id, isDataMask: false }
	})

const getApplicationInvoiceInfoUpdateById = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/information/update`, {
		params: { id, isDataMask: false }
	})

const getApplicationInvoiceOfCommodityInfoById = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/items/${id}`)

const getApplicationInvoiceUpdateOfCommodityInfoById = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/application/update/items/${id}`)

const getSubmitInfoById = (id: number) =>
	get(`${FINANCE_API}/financeInvoiceApplicationManager/application/submitView/${id}`)

const setSubmitInvoiceById = (id: number) =>
	put(`${FINANCE_API}/financeInvoiceApplicationManager/application/submit/${id}`)

const setDeleteInvoiceById = (id: number) =>
	del(`${FINANCE_API}/financeInvoiceApplicationManager/application/delete/${id}`)

const getApplicationInvoiceExport = (data: object) =>
	post(`${FINANCE_API}/financeInvoiceApplicationManager/application/export`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

const getApplicationInvoiceDownload = (params: object) =>
	get(`${FINANCE_API}/financeInvoiceApplicationManager/application/downloadFmsInvoiceFile`, {
		params,
		responseType: 'blob'
	})

export {
	getTableInfo,
	getApplicationPage,
	getInvoiceInfo,
	getInvoiceOfCommodityInfo,
	getInvoiceOfCustomerInfo,
	getInvoicingApprovalInfo,
	getInvoicingApprovalCenterInfo,
	getInvoiceApprovalInfo,
	getInvoiceApprovalCenterInfo,
	getInvoiceOfCommodityApprovalInfo,
	getInvoiceOfCommodityApprovalCenterInfo,
	getInvoiceFiles,
	getInvoiceDownload,
	getRefundAdjustmentByDeliveryId,
	getTransactionBillByDeliveryId,
	getInvoiceExport,
	getChannelListByUser,
	getCommodityListForInvoice,
	getInvoiceReceiveAccountListByChannelId,
	getDefaultInvoiceInfoByChannelId,
	getInvoiceInfoListByChannelId,
	getInvoiceInfoById,
	setCreateInvoice,
	setUpdateInvoice,
	setCreateOrderInvoice,
	setUpdateOrderInvoice,
	getApplicationInfoById,
	getApplicationInfoUpdateById,
	getApplicationInvoiceInfoById,
	getApplicationInvoiceInfoUpdateById,
	getApplicationInvoiceOfCommodityInfoById,
	getApplicationInvoiceUpdateOfCommodityInfoById,
	getSubmitInfoById,
	setSubmitInvoiceById,
	setDeleteInvoiceById,
	getApplicationInvoiceExport,
	getApplicationInvoiceDownload
}
