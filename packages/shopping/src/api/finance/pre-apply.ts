
import { FINANCE_API, ORDER_CLIENT_API, get, post, put, del, ORDER_REPORT_API, CHANNEL_ADMIN_API, CHANNEL_API_V2 } from '../request'

const getTableInfo = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/page`, { data })

const createPreApply = (data: object) => post(`${FINANCE_API}/financeForecastQuotation/create`, { data })

const getCustomerList = (params: object) => get(`${CHANNEL_API_V2}/channelOutletsQuery/directSubordinatePageListForForecastQuotation`, { params })
export { getTableInfo, getCustomerList, createPreApply }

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