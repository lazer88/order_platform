import { get, post, FINANCE_API, ACTIVITI_API } from '@/api/request'

const FINANCE_REPORT = `${FINANCE_API}/financePriceApplication/report`

// 报表-价格申请价格明细报表分页列表
export const priceDetailReportPageListForClient = (data: object) => post(`${FINANCE_REPORT}/priceDetailReportPageListForClient`, { data })

// 报表-价格明细报表-导出
export const clientPriceDetailReportExport = (data: object) => post(`${FINANCE_REPORT}/clientPriceDetailReportExport`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })
