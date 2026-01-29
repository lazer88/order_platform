import { FINANCE_API, get, post } from '@/api/request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotationChangeApply/changeApplyPge`, { data })

// 变更申请-查看-简要信息
const getSummary = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApply/getSummaryInfoForChangeApply/${id}`)
// 变更申请-查看-执行区域
const getRegionScope = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApply/getRegionScopeForChangeApply/${id}`)

// 变更申请-查看-预报清单
const getChangeApplyList = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApply/getChangeApplyItemByApplyId/${id}`)

// 变更申请-查看-变更申请简要
const getBrief = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApply/getChangeApplyBrief/${id}`)

// 变更申请-查看-项目信息
const getAssociatedProjects = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApply/getAssociatedProjectsForChangeApply/${id}`)

// 变更申请-查看-申请信息
const getApplyInfo = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApply/getApplyInfoForChangeApply/${id}`)

// 导出
const exportPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotationChangeApply/financeExport`, { data, responseType: 'blob' })

// 变更申请-审批单-简要信息
const getSummaryInfoForChangeApplyForApproval = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getSummaryInfoForChangeApplyForApproval/${id}`)

// 变更申请-审批单-执行区域
const getRegionScopeForChangeApplyForApproval = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getRegionScopeForChangeApplyForApproval/${id}`)

// 变更申请-审批单-预报清单
const getChangeApplyItemByApplyIdForApproval = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getChangeApplyItemByApplyIdForApproval/${id}`)

// 变更申请-审批单-变更申请简要
const getChangeApplyBriefForApproval = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getChangeApplyBriefForApproval/${id}`)

// 变更申请-审批单-项目信息
const getAssociatedProjectsForChangeApplyForApproval = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getAssociatedProjectsForChangeApplyForApproval/${id}`)

//变更申请-审批单-申请信息
const getApplyInfoForChangeApplyForApproval = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getApplyInfoForChangeApplyForApproval/${id}`)

// 变更申请-审批单-调价记录
const getAdjustPriceForChangeApply = (id: number) => get(`${FINANCE_API}/financeForecastQuotationChangeApplyApproval/getAdjustPriceForChangeApply/${id}`)

export {
    getTableInfo, getSummary, getRegionScope, getChangeApplyList, getBrief, getAssociatedProjects, getApplyInfo,
    getAdjustPriceForChangeApply,
    getApplyInfoForChangeApplyForApproval,
    getAssociatedProjectsForChangeApplyForApproval,
    getChangeApplyBriefForApproval,
    getChangeApplyItemByApplyIdForApproval,
    getRegionScopeForChangeApplyForApproval,
    getSummaryInfoForChangeApplyForApproval,
    exportPreApply
}

