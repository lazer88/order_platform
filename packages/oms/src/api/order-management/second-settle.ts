import { get, post, del, put, ORDER_REPORT_API } from '@/api/request'

//  二类结算管理  列表
export const pageList = (data: object) => post(`${ORDER_REPORT_API}/orderSecondarySettlement/pageList`, { data })

// 待结算数据
// 待结算导出key
export const downloadOrderSecondaryPendingSettlementFormsKey = (data: object) =>
	post(`${ORDER_REPORT_API}/orderSecondarySettlement/downloadOrderSecondaryPendingSettlementFormsKey`, { data })

// 待结算获取下载进度
export const getOrderSecondaryPendingSettlementDownloadProgress = (data: object) => post(`${ORDER_REPORT_API}/orderSecondarySettlement/getOrderSecondaryPendingSettlementDownloadProgress`, { data })

// 待结算通过key下载文件
export const downloadOrderSecondPendingSettlementFilesByUniqueId = (data: object) =>
	post(`${ORDER_REPORT_API}/orderSecondarySettlement/downloadOrderSecondPendingSettlementFilesByUniqueId`, { data, timeout: 1000 * 60 * 30, responseType: 'arraybuffer' })
    
// 全部部分数据
// 获取导出二类结算key
export const downloadOrderSecondarySettlementFormsKey = (data: object) =>
	post(`${ORDER_REPORT_API}/orderSecondarySettlement/downloadOrderSecondarySettlementFormsKey`, { data })

// 获取导出二类结算下载进度
export const getOrderSecondarySettlementDownloadProgress = (data: object) => post(`${ORDER_REPORT_API}/orderSecondarySettlement/getOrderSecondarySettlementDownloadProgress`, { data })

// 通过key下载二类结算数据文件
export const downloadSecondarySettlementFilesByUniqueId = (data: object) =>
	post(`${ORDER_REPORT_API}/orderSecondarySettlement/downloadSecondarySettlementFilesByUniqueId`, { data, timeout: 1000 * 60 * 30, responseType: 'arraybuffer' })

// ERP
// ERP导出key
export const downloadOrderPurchasePriceErpFormsKey = (data: object) =>
	post(`${ORDER_REPORT_API}/orderSecondarySettlement/downloadOrderPurchasePriceErpFormsKey`, { data })

// ERP获取下载进度
export const getOrderPurchasePriceErpDownloadProgress = (data: object) => post(`${ORDER_REPORT_API}/orderSecondarySettlement/getOrderPurchasePriceErpDownloadProgress`, { data })

// ERP通过key下载文件
export const downloadOrderPurchasePriceErpFilesByUniqueId = (data: object) =>
	post(`${ORDER_REPORT_API}/orderSecondarySettlement/downloadOrderPurchasePriceErpFilesByUniqueId`, { data, timeout: 1000 * 60 * 30, responseType: 'arraybuffer' })


// 导入
// 导入已结算数据-执行导入
export const importFile = (data: object) => post(`${ORDER_REPORT_API}/orderSecondarySettlement/checkFileContent`, { data })

// 导入已结算数据-下载失败记录
export const downloadFailedFile = (params: object) => post(`${ORDER_REPORT_API}/orderSecondarySettlement/downloadFailedFile`, { params, responseType: 'blob' })

// 导入已结算数据-导入文件
export const handleFile = (params: object) => post(`${ORDER_REPORT_API}/orderSecondarySettlement/importFile`, { params })

