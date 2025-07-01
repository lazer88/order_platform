import { get, post, FINANCE_API, ACTIVITI_API } from '@/api/request'

const FINANCE_REPORT = `${FINANCE_API}/financePriceApplicationManager/report`

// 报表-价格申请价格明细报表分页列表
export const priceDetailReportPageListForManager = (data: object) => post(`${FINANCE_REPORT}/priceDetailReportPageListForManager`, { data })

// 报表-价格明细报表-导出
export const managerPriceDetailReportExport = (data: object) => post(`${FINANCE_REPORT}/managerPriceDetailReportExport`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 报表-价格申请整单跟踪报表分页列表
export const fullOrderTrackingReportPageList = (data: object) => post(`${FINANCE_REPORT}/fullOrderTrackingReportPageList`, { data })

// 报表-整单跟踪报表-导出
export const fullOrderTrackingReportExport = (data: object) => post(`${FINANCE_REPORT}/fullOrderTrackingReportExport`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

// 根据流程key查询流程进度配置列表
export const listByProcessKey = (key: string) => get(`${ACTIVITI_API}/actApprovalProgressConfig/listByProcessKey/${key}`)

// 报表-价格申请审批监控报表分页列表
export const approvalMonitoringReportPageList = (data: object) => post(`${FINANCE_REPORT}/approvalMonitoringReportPageList`, { data })

// 报表-价格申请审批监控报表-导出
export const exportApprovalMonitoringReport = (data: object) => post(`${FINANCE_REPORT}/exportApprovalMonitoringReport`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })