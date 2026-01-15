
import { FINANCE_API, ORDER_CLIENT_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_ADMIN_API, CHANNEL_API_V2 } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

const createPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/create`, { data })

const getCustomerList = (params: object) => get(`${CHANNEL_API_V2}/channelOutletsQuery/directSubordinatePageListForForecastQuotation`, {params})
export { getTableInfo, getCustomerList, createPreApply }