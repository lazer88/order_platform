import { get, post, put, CONSULT_API, OPPTY_API, COMMODITY_API } from '@/api/request'

// 客户端成品码申请分页列表
export const skuCodeApplicationList = (data: object) =>
    post(`${CONSULT_API}/manager/consultSkuCodeApplication/pageList`, { data })

// 成品码申请 查看
export const viewSkuApplyDetail = (id: number) => get(`${CONSULT_API}/manager/consultSkuCodeApplication/viewSkuCodeApply/${id}`)


// 商用工具咨询-提供物料列表给成品码申请
export const getMaterialListForSkuCodeApply = (id: number) => get(`${CONSULT_API}/client/consultCommercialTool/getMaterialListForSkuCodeApply/${id}`)

// 二类订单咨询-提供设备明细列表给成品码申请
export const getDeviceListForSkuCodeApply = (id: number) => get(`${CONSULT_API}/client/second-order-consult/getDeviceListForSkuCodeApply/${id}`)

// 成品码申请【审批查看】
export const getApprovalViewSkuCodeApplyDetail = (data: object) => post(`${CONSULT_API}/manager/consultSkuCodeApplication/approvalViewSkuCodeApply`, { data })

// 获取文件模板(二类订单商品）
export const getSecondTemplateUrl = () => get(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/getSecondTemplateUrl`)

// 获取文件模板(商用工具商品）
export const getCommercialTemplateUrl = () => get(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/getCommercialTemplateUrl`)

// 二类上传申请结果文件(二类订单商品
export const uploadSecondFile = (data: object) => post(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/uploadSecondFile`, { data })

// 商用工具上传申请结果文件(商用工具商品
export const uploadCommercialFile = (data: object) => post(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/uploadCommercialFile`, { data })

// 下载错误结果(二类订单商品）
export const downloadSecondFailResult = (params: object) => get(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/downloadSecondFailResult`, {
    params,
    responseType: 'blob'
})

// 下载错误结果(商用工具商品）
export const downloadCommercialFailResult = (params: object) => get(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/downloadCommercialFailResult`, {
    params,
    responseType: 'blob'
})

// 获取可导入数据复核(二类订单商品）
export const getSecondSuccessData = (params: object) => get(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/getSecondSuccessData`, { params })
// 获取可导入数据复核(商用工具商品）
export const getCommercialSuccessData = (params: object) => get(`${CONSULT_API}/manager/consultSkuCodeApply/approval-import/getCommercialSuccessData`, { params })

// 成品码申请审批校验
export const skuCodeApplyApprovalCheck = (data: object) => post(`${CONSULT_API}/manager/consultSkuCodeApplication/skuCodeApplyApprovalCheck`, { data })

// 二类订单咨询-录入商品后调用更新入库状态
export const updateInstockStatus = (data: object) => post(`${CONSULT_API}/manager/second-order-consult/updateInstockStatus`, { data })

// 货期咨询-录入商品后调用更新入库状态
export const updateCommodityInstockStatus = (data: object) => post(`${CONSULT_API}/manager/consult-order-delivery/updateCommodityInstockStatus`, { data })

// 成品码申请-二类咨询单-下载模板数据
export const downloadConsultSkuCommodityTemplate = (params: object) => get(`${CONSULT_API}/manager/consultSkuCodeApplicationSecondCommodityList/download`, { params, responseType: 'blob' })

// 成品码申请-商用工具咨询单-下载模板数据
export const downloadConsultSkuToolTemplate = (params: object) => get(`${CONSULT_API}/manager/consultSkuCodeApplicationCommercialToolCommodityList/download`, { params, responseType: 'blob' })

// 导出商品列表
export const exportCommodityList = (data: { id: number }) => post(`${CONSULT_API}/manager/consultSkuCodeApplication/exportCommodityList/${data.id}`, { data, responseType: 'blob' })