import { FINANCE_API, ORDER_API, get, post, put, del } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeInvoiceApplicationManager/page`, { data })

const getInvoiceInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/information`, { params })

const getInvoiceOfCommodityInfo = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/items/${id}`)

const getInvoiceOfCustomerInfo = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/summary/${id}`)

const getInvoicingApprovalInfo = (id: string | number) =>
	get(`${FINANCE_API}/financeInvoiceApplicationManager/approval/summary/${id}`)

const getInvoiceApprovalInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/approval/information`, { params })

const getInvoiceOfCommodityApprovalInfo = <T = any>(id: string | number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplicationManager/approval/items/${id}`)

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

export {
	getTableInfo,
	getInvoiceInfo,
	getInvoiceOfCommodityInfo,
	getInvoiceOfCustomerInfo,
	getInvoicingApprovalInfo,
	getInvoiceApprovalInfo,
	getInvoiceOfCommodityApprovalInfo,
	getInvoiceFiles,
	getInvoiceDownload,
	getRefundAdjustmentByDeliveryId,
	getTransactionBillByDeliveryId,
	getInvoiceExport
}
