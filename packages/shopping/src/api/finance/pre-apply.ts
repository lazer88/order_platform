
import { FINANCE_API, ORDER_CLIENT_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_ADMIN_API, CHANNEL_API_V2 } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

const createPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/create`, { data })

const getCustomerList = (params: object) => get(`${CHANNEL_API_V2}/channelOutletsQuery/directSubordinatePageListForForecastQuotation`, {params})

// 预报单查看-简要信息
const getPreApplyInfo = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getSummaryInfo`, {params})


export { getTableInfo, getCustomerList, createPreApply, getPreApplyInfo}