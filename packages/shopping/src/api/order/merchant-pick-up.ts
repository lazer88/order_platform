import { COMMODITY_API, get, MERCHANT_API, post } from "../request";

// 分页列表
export const getMerchantList = (data: object) => post(`${MERCHANT_API}/orderMerchantPickupRecord/page`, { data })

// 导入模板下载
export const getTemplate = () => get(`${MERCHANT_API}/orderMerchantPickupRecord/import/template`)

// 导入
export const uploadMerchantImportFile = (data: object) => post(`${MERCHANT_API}/orderMerchantPickupRecord/import`, { data })

// 下载失败记录
export const getMerchantFailData = (params: object) => get(`${MERCHANT_API}/orderMerchantPickupRecord/import/downloadFailRecord`, { params, responseType: 'blob' })

// 确认导入
export const getMerchantImportSuccessData = (params: object) => get(`${MERCHANT_API}/orderMerchantPickupRecord/import/confirmImport`, { params })

// /gree-business-order-order/admin-api/v1/client/orderMerchantPickupRecord/export
// 导出
export const exportMerchantData = (data: object) => post(`${MERCHANT_API}/orderMerchantPickupRecord/export`, { 
    data,
    timeout: 1000 * 60 * 30,
    responseType: 'blob' 
})

// 获取所有类目树
export const getCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTree`)