import { FINANCE_API,  get, post, put, del, ORDER_REPORT_API, CHANNEL_API_V2 } from '../../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

export { getTableInfo }