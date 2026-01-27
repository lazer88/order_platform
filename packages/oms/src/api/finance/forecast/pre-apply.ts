import { FINANCE_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotationManager/page`, { data })

// 预报申请-启用-整单-列表
const enableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/enable/${id}`)
// 预报申请-禁用-整单-列表
const disableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/disable/${id}`)
// 预报申请-作废-整单-列表
const invalidListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/invalid/${id}`)
// 预报申请-导出
const exportPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotationManager/financeExport`,{ data, responseType: 'blob' })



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
