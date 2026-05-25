
import { get, post, FINANCE_API} from '@/api/request'

// 业绩整理-分页查询
export const pageList = (data: object) => post(`${FINANCE_API}/financePerformanceConsolidationRecordManager/page`, { data })

// 业绩整理-单个下载合同
export const downloadContract = (params: object) => get(`${FINANCE_API}/financePerformanceConsolidationRecordManager/downloadContract`, { params, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 业绩整理-批量设置查阅情况
export const batchSettingViewStatus = (data: object) => post(`${FINANCE_API}/financePerformanceConsolidationRecordManager/batchSettingViewStatus`, { data })

// 业绩整理-批量备注
export const batchNote = (data: object) => post(`${FINANCE_API}/financePerformanceConsolidationRecordManager/batchNote`, { data })

// 业绩整理-导出
export const downloadExport = (data: object) => post(`${FINANCE_API}/financePerformanceConsolidationRecordManager/export`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 业绩整理-批量下载合同（校验）
export const batchDownloadContractCheck = (data: object) => post(`${FINANCE_API}/financePerformanceConsolidationRecordManager/batchDownloadContractCheck`, { data })

// 业绩整理-批量下载合同
export const batchDownloadContract = (params: object) => post(`${FINANCE_API}/financePerformanceConsolidationRecordManager/batchDownloadContract`, { params, timeout: 1000 * 60 * 30, responseType: 'blob' })
