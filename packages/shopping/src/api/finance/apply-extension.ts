import { FINANCE_API, post, get, put, del } from "../request"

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

// 批量申请延期-获取需要补充合同信息的预报申请
export const getPreApplySupplementaryContractList = (data: object) =>
    post(`${FINANCE_API}/financeForecastQuotationExtensionApplication/getSupplementaryContractList`, {
        data
    })

// 批量申请延期 创建
export const extensionApplicatiobatchCreate = (data: object) =>
    post(`${FINANCE_API}/financeForecastQuotationExtensionApplication/batchCreate`, { data })


// 延期申请-审批页
export const viewForApproval = (id: number) =>
    get(`${FINANCE_API}/financeForecastQuotationExtensionApplication/viewForApproval/${id}`)