
import { COMMODITY_API_V2 } from '@oms/api/request'
import { FINANCE_API, ORDER_CLIENT_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_ADMIN_API, CHANNEL_API_V2, CONSULT_API } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

const createPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/create`, { data })


// 预报单查看-简要信息
const getPreApplyInfo = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getSummaryInfo`, {params})


const updatePreApply = (data: object) => put(`${FINANCE_API}/financeForecastQuotation/update`, { data })

const getCustomerList = (params: object) => get(`${CHANNEL_API_V2}/channelOutletsQuery/directSubordinatePageListForForecastQuotation`, { params })

const mallCommoditySearch = (data: object) => post(`${COMMODITY_API_V2}/commodity/pageCommodityForForecastQuotation`, {data})

const getPreApplyDetail = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getDetail`, { params })

const getPreApplySummary = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getSummaryInfo`, { params })

const getPreApplyProjectInfo = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getAssociatedProjects`, { params })

const getPreApplyCommodityList = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getPriceCatalog`, { params })

const getPreApplyRegionScope = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getRegionScope`, { params })

const getConsultList = (data: object) => post(`${CONSULT_API}/client/consultOrderPrice/getUserClientListForFinance`, { data })

const getConsultCommodity = (data: object) => post(`${COMMODITY_API_V2}/commodity/pageConsultCommodityForForecastQuotation`, { data })
export {
    getTableInfo,
    getCustomerList,
    createPreApply,
    updatePreApply,
    mallCommoditySearch,
    getPreApplyDetail,
    getPreApplySummary,
    getPreApplyProjectInfo,
    getPreApplyCommodityList,
    getPreApplyRegionScope,
    getPreApplyInfo,
    getConsultList,
    getConsultCommodity
}
