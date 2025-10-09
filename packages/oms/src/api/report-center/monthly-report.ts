// /gree-business-order-order/order-api/v1/manager/orderMonthPlan/reportPage
import { get, post, ORDER_ADMIN_API, ORDER_API} from '@/api/request'

// 月计划报表 列表
export const pageList = (data: object) => post(`${ORDER_API}/orderMonthPlan/reportPage`, { data })

// /gree-business-order-order/order-api/v1/manager/orderMonthPlan/handleReportExport

// 报表-月计划报表-导出
export const monthPlanExport = (data: object) => post(`${ORDER_API}/orderMonthPlan/handleReportExport`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

