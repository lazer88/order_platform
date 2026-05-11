import { FINANCE_API, ORDER_CLIENT_API, get, post, put, del, ORDER_REPORT_API } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeInvoiceApplication/page`, { data })

const getCommodityOfInvoiceTableInfo = <T = any>(data: object) =>
	post<T>(`${ORDER_CLIENT_API}/deliveryInfoDetail/getDeliveryInfoAndDeliveryDetailPage`, { data })

const getInvoiceDefailt = (params: object) =>
	get(`${FINANCE_API}/financeInvoice/getDefaultInvoiceForApplication`, { params })

const getInvoiceList = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoice/listInvoiceForApplication`, { params })

const getInvoiceDetail = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoice/getInvoiceDetail`, { params })

const setCreateInvoice = (data: object) => post(`${FINANCE_API}/financeInvoice/createInvoice`, { data })

const setUpdateInvoice = (data: object) => put(`${FINANCE_API}/financeInvoice/updateInvoice`, { data })

const setCreateOrderInvoice = <T = any>(data: object) =>
	post<T>(`${FINANCE_API}/financeInvoiceApplication/create`, { data })

const setUpdateOrderInvoice = <T = any>(data: object) =>
	put<T>(`${FINANCE_API}/financeInvoiceApplication/update`, { data })

const getInvoiceOfCustomerInfo = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/summary/${id}`)

const getInvoiceOfCustomerInfoForUpdate = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/summary/update/${id}`)

const getInvoiceInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/information`, { params })

const getInvoiceInfoForUpdate = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/update/information`, { params })

const getInvoiceOfCommodityInfo = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/items/${id}`)

const getInvoiceUpdateOfCommodityInfo = <T = any>(id: number) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/update/items/${id}`)

const getSubmitInvoiceInfo = (id: number) => get(`${FINANCE_API}/financeInvoiceApplication/submitView/${id}`)

const onSubmitInvoice = (id: number) => put(`${FINANCE_API}/financeInvoiceApplication/submit/${id}`)

const setDeleteInvoice = (id: number) => del(`${FINANCE_API}/financeInvoiceApplication/delete/${id}`)

const getInvoicingApprovalInfo = (id: string) => get(`${FINANCE_API}/financeInvoiceApplication/approval/summary/${id}`)

const getInvoicingApprovalCenterInfo = <T = any>(id: string) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/approvalCenter/summary/${id}`)

const getInvoiceApprovalInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/approval/information`, { params })

const getInvoiceApprovalCenterInfo = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/approvalCenter/information`, { params })

const getInvoiceOfCommodityApprovalInfo = <T = any>(id: string) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/approval/items/${id}`)

const getInvoiceOfCommodityApprovalCenterInfo = <T = any>(id: string) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/approvalCenter/items/${id}`)

const getInvoiceTypes = <T = any>(params: object) =>
	get<T>(`${FINANCE_API}/financeInvoiceApplication/getInvoiceUrlSuffixType`, { params })

const getInvoiceDownload = (params: object) =>
	get(`${FINANCE_API}/financeInvoiceApplication/downloadFmsInvoiceFile`, { params, responseType: 'blob' })

const getInvoiceExport = (data: object) =>
	post(`${FINANCE_API}/financeInvoiceApplication/export`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

const getInvoiceDetailForKey = (data: object) =>
	post(`${ORDER_REPORT_API}/invoiceDetail/downloadInvoiceDetailFormsKey`, { data })

const getFileKeyRate = (params: object) => get(`${ORDER_REPORT_API}/invoiceDetail/getDownloadProgress`, { params })

const getFileKeyForDownload = (params: object) =>
	get(`${ORDER_REPORT_API}/invoiceDetail/downloadInvoiceDetailFilesByUniqueId`, {
		params,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

export {
	getTableInfo,
	getCommodityOfInvoiceTableInfo,
	getInvoiceDefailt,
	getInvoiceList,
	getInvoiceDetail,
	setCreateInvoice,
	setUpdateInvoice,
	setCreateOrderInvoice,
	setUpdateOrderInvoice,
	getInvoiceOfCustomerInfo,
	getInvoiceOfCustomerInfoForUpdate,
	getInvoiceInfo,
	getInvoiceInfoForUpdate,
	getInvoiceOfCommodityInfo,
	getInvoiceUpdateOfCommodityInfo,
	onSubmitInvoice,
	getSubmitInvoiceInfo,
	setDeleteInvoice,
	getInvoicingApprovalInfo,
	getInvoicingApprovalCenterInfo,
	getInvoiceApprovalInfo,
	getInvoiceApprovalCenterInfo,
	getInvoiceOfCommodityApprovalInfo,
	getInvoiceOfCommodityApprovalCenterInfo,
	getInvoiceTypes,
	getInvoiceDownload,
	getInvoiceExport,
	getInvoiceDetailForKey,
	getFileKeyRate,
	getFileKeyForDownload
}
