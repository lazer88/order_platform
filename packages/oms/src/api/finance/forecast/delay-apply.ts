import { FINANCE_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/page`, { data })
const getDelayDetail = (id: number) => get(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/view/${id}`)
const getApprovalDetail = (id: number) => get(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/viewForApproval/${id}`)

const exportPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotationExtensionApplicationManager/export`,{ data, responseType: 'blob' })


export { getTableInfo, getDelayDetail, getApprovalDetail, exportPreApply }
