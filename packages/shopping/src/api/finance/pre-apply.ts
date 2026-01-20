
import {
    ADMIN_API,
    CHANNEL_API,
    CHANNEL_API_V2,
    COMMODITY_API,
    FINANCE_API,
    get,
    post,
    put,
    del
} from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

const createPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/create`, { data })

const getCustomerList = (params: object) => get(`${CHANNEL_API_V2}/channelOutletsQuery/directSubordinatePageListForForecastQuotation`, { params })
export { getTableInfo, getCustomerList, createPreApply }

export const financeForecastQuotationExport = (data: object) =>
    post(`${FINANCE_API}/financeForecastQuotation/export`, { data, timeout: 1000 * 60 * 30, responseType: 'blob' })

export const financeForecastQuotationImportTemplate = (type: string) =>
    get(`${FINANCE_API}/financeForecastQuotation/import/template/${type}`)

export const financeForecastQuotationImport = (data: object) =>
    post(`${FINANCE_API}/financeForecastQuotation/import`, { data })

export const financeForecastQuotationImportGetSuccessData = (params: object) =>
    get(`${FINANCE_API}/financeForecastQuotation/import/getSuccessData`, { params })

export const financeForecastQuotationImportDownloadFailRecord = (params: object) =>
    get(`${FINANCE_API}/financeForecastQuotation/import/downloadFailRecord`, { params, responseType: 'blob' })

export const getReceiverCompanyName = () => get(`${CHANNEL_API}/channelOutlets/getParentOutlets`)

export const getLineValue = () => get(`${COMMODITY_API}/mallCommoditySearch/listMallCommodityProductLineValue`)

export const getCurrentOrgProductLine = (data: object) =>
    post(`${ADMIN_API}/sysOrgProduct/getCurrentOrgProductLine`, { data })

// 查看申请延期
export const viewApplyExtension = (id: number) =>
    get(`${FINANCE_API}/financeForecastQuotationExtensionApplication/viewApplyExtension/${id}`)

// 延期申请-新增
export const extensionCreate = (data: object) =>
    post(`${FINANCE_API}/financeForecastQuotationExtensionApplication/create`, { data })

// 延期申请-编辑
export const extensionUpdate = (data: object) =>
    put(`${FINANCE_API}/financeForecastQuotationExtensionApplication/update`, { data })

// 预报申请-删除
export const deletePreApply = (id: number) => del(`${FINANCE_API}/financeForecastQuotation/delete`, {
    params: { forecastQuotationId: id }
})

// 预报申请-取消
export const cancelPreApply = (id: number) => put(`${FINANCE_API}/financeForecastQuotation/cancel`, {
    params: { forecastQuotationId: id }
})

// 预报申请-提交
export const submitPreApply = (id: number) => put(`${FINANCE_API}/financeForecastQuotation/submit/${id}`)
