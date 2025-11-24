import { get, post, CONSULT_API } from '@/api/request'

// 报表-技术咨询分页列表 
export const pageListForTechApproval = (data: object) => post(`${CONSULT_API}/manager/consultTechnology/report/pageListForTechApproval`, { data })

// 导出-技术咨询报表
export const exportReportForTechApproval = (data: object) => post(`${CONSULT_API}/manager/consultTechnology/exportReportForTechApproval`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })