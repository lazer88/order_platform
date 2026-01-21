import { FINANCE_API,  get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotationManager/page`, { data })

// 预报清单-启用
const enableById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationPriceList/enable/${id}`)

// 预报清单-禁用
const disableById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationPriceList/disable/${id}`)

// 预报申请-启用-整单
const enableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/enable/${id}`)
// 预报申请-禁用-整单
const disableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/disable/${id}`)


export { getTableInfo, enableById, disableById, enableListById, disableListById}