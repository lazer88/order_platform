import { FINANCE_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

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
const exportPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotationChangeApply/financeExport`,{ data, responseType: 'blob' })

export { getTableInfo, getSummary, getRegionScope, getChangeApplyList, getBrief, getAssociatedProjects, getApplyInfo, exportPreApply }