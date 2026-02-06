import { FINANCE_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/page`, { data })
const getDelayDetail = (id: number) => get(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/view/${id}`)
const getApprovalDetail = (id: number) => get(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/viewForApproval/${id}`)

const exportPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/export`,{ data, responseType: 'blob' })

const FINANCE_API_MANAGER = `${FINANCE_API}/financeForecastQuotationExtensionApplicationManager`

// 延期申请-导入审批-下载模板
const getApprovalTemplate = () => get(`${FINANCE_API_MANAGER}/importApproval/template`)

// 延期申请-导入审批-执行导入
const  getApprovalImportFile = (data: object) => post(`${FINANCE_API_MANAGER}/importApproval`, { data })

// 延期申请-导入审批-下载失败记录
const getApprovalDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/importApproval/downloadFailRecord`, { params, responseType: 'blob' })

// 延期申请-导入审批-导入文件
const approvalImport = (params: object) => post(`${FINANCE_API_MANAGER}/importApproval/handleApproval`, { params })

// 延期申请-导入审批-获取导入进度
const getApprovalImportProgress = (params: object) => get(`${FINANCE_API_MANAGER}/importApproval/progressSummary`, { params })

// 延期申请-导入审批-获取导入结果
const getApprovalResult = (params: object) => get(`${FINANCE_API_MANAGER}/importApproval/result`, { params })

//  延期申请-导入审批-终止导入
const stopApprovalUpload = (params: object) => post(`${FINANCE_API_MANAGER}/importApproval/stop`, { params })

// 延期申请-导入审批-下载执行失败记录
const getExecuteApprovalDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/importApproval/downloadExecuteFailRecord`, { params, responseType: 'blob' })



export {
	getTableInfo,
	getDelayDetail,
	getApprovalDetail,
	exportPreApply,
	getApprovalTemplate,
	getApprovalImportFile,
	getApprovalDownloadFailRecord,
	approvalImport,
	getApprovalImportProgress,
	getApprovalResult,
	stopApprovalUpload,
	getExecuteApprovalDownloadFailRecord
}
