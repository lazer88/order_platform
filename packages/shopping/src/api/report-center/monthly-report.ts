import { get, post, ORDER_CLIENT_API} from '@/api/request'

// 月计划报表 列表
export const pageList = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlan/reportPage`, { data })

// 报表-月计划报表-导出
export const monthPlanExport = (data: object) => post(`${ORDER_CLIENT_API}/orderMonthPlan/handleReportExport`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })