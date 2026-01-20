import { FINANCE_API,  get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

// 预报清单-启用
const enableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationPriceList/enable/${id}`)

// 预报清单-禁用
const disableListById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationPriceList/disable/${id}`)

// 预报申请-启用
const enableApplyById = (id: number) => put(`${FINANCE_API}/financeForecastQuotationManager/enable/${id}`)




export { getTableInfo, enableListById, disableListById}