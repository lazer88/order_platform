import { FINANCE_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

const FINANCE_API_MANAGER = `${FINANCE_API}/financeForecastQuotationManager`

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotationManager/page`, { data })

// 预报申请-启用-整单-列表
const enableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/enable/${id}`)

// 预报申请-禁用-整单-列表
const disableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/disable/${id}`)

// 预报申请-作废-整单-列表
const invalidListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/invalid/${id}`)

// 预报申请-导出
const exportPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotationManager/financeExport`,{ data, responseType: 'blob' })

// 
const FINANCE_API_CONTROLLER = `${FINANCE_API}/financeForecastQuotationPriceListManagerController`

// 分页弹窗
// 批量启用预报清单-系统操作-分页弹窗
const pageForBatchEnable = (data: object) => post(`${FINANCE_API_CONTROLLER}/pageForBatchEnable`, { data })
// 批量启用预报清单-系统操作
const handleBatchEnable = (data: object) => post(`${FINANCE_API_CONTROLLER}/batchEnable`, { data })
// 批量启用预报清单-系统操作-下载执行失败记录
const getPageBatchEnableDownloadFailRecord = (params: object) => get(`${FINANCE_API_CONTROLLER}/system/downloadExecuteFailRecordForBatchEnable`, { params, responseType: 'blob' })

// 批量禁用预报清单-系统操作-分页弹窗
const pageForBatchDisable = (data: object) => post(`${FINANCE_API_CONTROLLER}/pageForBatchDisable`, { data })
// 批量禁用预报清单-系统操作
const handleBatchDisable = (data: object) => post(`${FINANCE_API_CONTROLLER}/batchDisable`, { data })
// 批量禁用预报清单-系统操作-下载执行失败记录
const getPageBatchDisableDownloadFailRecord = (params: object) => get(`${FINANCE_API_CONTROLLER}/system/downloadExecuteFailRecordForBatchDisable`, { params, responseType: 'blob' })


// 预报申请-批量启用预报清单-下载模板
const getBatchEnableCommodityTemplate = () => get(`${FINANCE_API_CONTROLLER}/import/getImportTemplateForBatchEnable`)
// 批量启用预报清单-导入文件
const batchEnableCommodityImportFile = (data: object) => post(`${FINANCE_API_CONTROLLER}/import/importFileForBatchEnable`, { data })
// 批量启用预报清单-下载导入失败记录
const getBatchEnableCommodityDownloadFailRecord = (params: object) => get(`${FINANCE_API_CONTROLLER}/import/downloadImportFailRecordForBatchEnable`, { params, responseType: 'blob' })
// 批量启用预报清单-执行导入
const batchEnableCommodityImport = (params: object) => put(`${FINANCE_API_CONTROLLER}/import/executeImportForBatchEnable`, { params })
// 批量启用预报清单-下载执行失败记录
const getExecuteBatchEnableCommodityDownloadFailRecord = (params: object) => get(`${FINANCE_API_CONTROLLER}/import/downloadExecuteFailRecordForBatchEnable`, { params, responseType: 'blob' })

// 预报申请-批量禁用预报清单-下载模板
const getBatchDisableCommodityTemplate = () => get(`${FINANCE_API_CONTROLLER}/import/getImportTemplateForBatchDisable`)
// 批量禁用预报清单-导入文件
const batchDisableCommodityImportFile = (data: object) => post(`${FINANCE_API_CONTROLLER}/import/importFileForBatchDisable`, { data })
// 批量禁用预报清单-下载导入失败记录
const getBatchDisableCommodityDownloadFailRecord = (params: object) => get(`${FINANCE_API_CONTROLLER}/import/downloadImportFailRecordForBatchDisable`, { params, responseType: 'blob' })
// 批量禁用预报清单-执行导入
const batchDisableCommodityImport = (params: object) => put(`${FINANCE_API_CONTROLLER}/import/executeImportForBatchDisable`, { params })
// 批量禁用预报清单-下载执行失败记录
const getExecuteBatchDisableCommodityDownloadFailRecord = (params: object) => get(`${FINANCE_API_CONTROLLER}/import/downloadExecuteFailRecordForBatchDisable`, { params, responseType: 'blob' })



// 批量启用整单-下载模板
const getBatchEnableTemplate = () => get(`${FINANCE_API_MANAGER}/import/getImportTemplateForBatchEnable`)
// 批量启用整单-导入文件
const batchEnableImportFile = (data: object) => post(`${FINANCE_API_MANAGER}/import/importFileForBatchEnable`, { data })
// 批量启用整单-下载导入失败记录
const getBatchEnableDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/import/downloadImportFailRecordForBatchEnable`, { params, responseType: 'blob' })
// 批量启用整单-执行导入
const batchEnableImport = (params: object) => put(`${FINANCE_API_MANAGER}/import/executeImportForBatchEnable`, { params })
// 批量启用整单-下载执行失败记录
const getExecuteBatchEnableDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/import/downloadExecuteFailRecordForBatchEnable`, { params, responseType: 'blob' })

// // 批量禁用整单-下载模板
const getBatchDisableTemplate = () => get(`${FINANCE_API_MANAGER}/import/getImportTemplateForBatchDisable`)
// 批量禁用整单-导入文件
const batchDisableImportFile = (data: object) => post(`${FINANCE_API_MANAGER}/import/importFileForBatchDisable`, { data })
// 批量禁用整单-下载导入失败记录
const getBatchDisableDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/import/downloadImportFailRecordForBatchDisable`, { params, responseType: 'blob' })
// 批量禁用整单-执行导入
const batchDisableImport = (params: object) => put(`${FINANCE_API_MANAGER}/import/executeImportForBatchDisable`, { params })
// 批量禁用整单-下载执行失败记录
const getExecuteBatchDisableDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/import/downloadExecuteFailRecordForBatchDisable`, { params, responseType: 'blob' })


// 批量延期设置-下载模板
const getBatchExtensionTemplate = () => get(`${FINANCE_API_MANAGER}/import/getImportTemplateForBatchExtensionSetting`)
// 批量延期设置- 文件导入
const batchExtensionImportFile = (data: object) => post(`${FINANCE_API_MANAGER}/import/importFileForBatchExtensionSetting`, { data })
// 批量延期设置-下载导入失败记录
const getBatchExtensionDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/import/downloadImportFailRecordForBatchExtensionSetting`, { params, responseType: 'blob' })
// 批量延期设置-执行导入
const batchExtensionImport = (params: object) => put(`${FINANCE_API_MANAGER}/import/executeImportForBatchExtensionSetting`, { params })
// 批量延期设置-下载执行失败记录
const getExecuteBatchExtensionDownloadFailRecord = (params: object) => get(`${FINANCE_API_MANAGER}/import/downloadExecuteFailRecordForBatchExtensionSetting`, { params, responseType: 'blob' })


// 预报单查看-简要信息
const getPreApplyInfo = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getSummaryInfo`, { params })

// 预报单查看-详细信息
const getDetail = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getDetail`, { params })

// 预报单查看-使用情况
const getUsage = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getUsage`, { params })

// 预报单查看-项目信息
const getAssociatedProjects = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getAssociatedProjects`, { params })

// 预报单查看-合同信息记录
const getContractRecords = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getContractRecords`, { params })

// 预报单查看-预报清单
const getPriceCatalog = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getPriceCatalog`, { params })

// 预报单查看-修改记录
const getModificationHistory = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getModificationHistory`, { params })

// 预报单查看-执行区域
const getRegionScope = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getRegionScope`, { params })

// 预报清单-启用
const getEnable = (id: number) => put(`${FINANCE_API}/financeForecastQuotationPriceList/enable/${id}`)

// 预报清单-禁用
const getDisable = (id: number) => put(`${FINANCE_API}/financeForecastQuotationPriceList/disable/${id}`)

// 预报单查看-调价记录
const getAdjustPrice = (params: object) => get(`${FINANCE_API}/financeForecastQuotationManager/getAdjustPrice`, { params })

// 查看-变更记录
const getChangeApplyRecord = (id: number) => get(`${FINANCE_API}/financeForecastQuotationManager/getChangeApplyRecord/${id}`)

// 查看-变更记录-变更明细
const getChangeApplyItemsById = (id: number) => get(`${FINANCE_API}/financeForecastQuotationManager/getChangeApplyItemByApplyId/${id}`)

const FINANCE_API_APPROVAL = `${FINANCE_API}/financeForecastQuotationManagerApproval`

// Approval 审批
// 预报单审批-查看-简要信息
const getApprovalSummaryInfo = (params: object) => get(`${FINANCE_API_APPROVAL}/getSummaryInfo`, { params })

// 预报单审批-查看-详细信息
const getApprovalDetail = (params: object) => get(`${FINANCE_API_APPROVAL}/getDetail`, { params })

// 预报单审批-查看-项目信息
const getApprovalAssociatedProjects = (params: object) => get(`${FINANCE_API_APPROVAL}/getAssociatedProjects`, { params })

// 预报单审批-查看-合同信息记录
const getApprovalContractRecords = (params: object) => get(`${FINANCE_API_APPROVAL}/getContractRecords`, { params })

// 预报单审批-查看-预报清单
const getApprovalPriceCatalog = (params: object) => get(`${FINANCE_API_APPROVAL}/getPriceCatalog`, { params })

// 预报单审批-查看-修改记录
const getApprovalModificationHistory = (params: object) => get(`${FINANCE_API_APPROVAL}/getModificationHistory`, { params })

// 预报单审批-查看-调价记录
const getApprovalAdjustPrice = (params: object) => get(`${FINANCE_API_APPROVAL}/getAdjustPrice`, { params })

// 预报单查看-执行区域
const getApprovalRegionScope = (params: object) => get(`${FINANCE_API_APPROVAL}/getRegionScope`, { params })

export {
    getApprovalRegionScope,
    getApprovalAdjustPrice,
    getApprovalModificationHistory,
    getApprovalPriceCatalog,
    getApprovalContractRecords,
    getApprovalAssociatedProjects,
    getApprovalSummaryInfo,
    getApprovalDetail,
    getAdjustPrice,
    getTableInfo,
    enableListById,
    disableListById,
    invalidListById,
    exportPreApply,
    
    pageForBatchEnable,
    handleBatchEnable,
    getPageBatchEnableDownloadFailRecord,
    pageForBatchDisable,
    handleBatchDisable,
    getPageBatchDisableDownloadFailRecord,

    getBatchEnableCommodityTemplate,
    batchEnableCommodityImportFile,
    getBatchEnableCommodityDownloadFailRecord,
    batchEnableCommodityImport,
    getExecuteBatchEnableCommodityDownloadFailRecord,
    getBatchDisableCommodityTemplate,
    batchDisableCommodityImportFile,
    getBatchDisableCommodityDownloadFailRecord,
    batchDisableCommodityImport,
    getExecuteBatchDisableCommodityDownloadFailRecord,

    getBatchEnableTemplate,
    batchEnableImportFile,
    getBatchEnableDownloadFailRecord,
    batchEnableImport,
    getExecuteBatchEnableDownloadFailRecord,

    getBatchDisableTemplate,
    batchDisableImportFile,
    getBatchDisableDownloadFailRecord,
    batchDisableImport,
    getExecuteBatchDisableDownloadFailRecord,

    getBatchExtensionTemplate,
    batchExtensionImportFile,
    getBatchExtensionDownloadFailRecord,
    batchExtensionImport,
    getExecuteBatchExtensionDownloadFailRecord,

    getPreApplyInfo,
    getDetail,
    getUsage,
    getAssociatedProjects,
    getContractRecords,
    getPriceCatalog,
    getModificationHistory,
    getRegionScope,
    getEnable,
    getDisable,
    getChangeApplyRecord,
    getChangeApplyItemsById
}
