
import { COMMODITY_API_V2 } from '@oms/api/request'
import { FINANCE_API, ORDER_CLIENT_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_ADMIN_API, CHANNEL_API_V2, CONSULT_API } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

const createPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/create`, { data })


// 预报单查看-简要信息
const getPreApplyInfo = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getSummaryInfo`, { params })

// 预报单查看-详细信息
const getDetail = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getDetail`, { params })

// 预报单查看-使用情况
const getUsage = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getUsage`, { params })

// 预报单查看-项目信息
const getAssociatedProjects = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getAssociatedProjects`, { params })

// 预报单查看-合同信息记录
const getContractRecords = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getContractRecords`, { params })

// 预报单查看-预报清单
const getPriceCatalog = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getPriceCatalog`, { params })

// 预报单查看-修改记录
const getModificationHistory = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getModificationHistory`, { params })

// 预报单查看-执行区域
const getRegionScope = (params: object) => get(`${FINANCE_API}/financeForecastQuotation/getRegionScope`, { params })

const updatePreApply = (data: object) => put(`${FINANCE_API}/financeForecastQuotation/update`, { data })

const getCustomerList = (params: object) => get(`${CHANNEL_API_V2}/channelOutletsQuery/directSubordinatePageListForForecastQuotation`, { params })

const mallCommoditySearch = (data: object) => post(`${COMMODITY_API_V2}/commodity/pageCommodityForForecastQuotation`, { data })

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
    getConsultCommodity,
    getRegionScope,
    getAssociatedProjects,
    getContractRecords,
    getPriceCatalog,
    getModificationHistory,
    getUsage,
    getDetail
}
