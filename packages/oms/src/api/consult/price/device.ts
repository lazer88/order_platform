import {
    get,
    post,
    CONSULT_API,
} from '@/api/request'

// 定义类型
export interface TypeADataItem {
    id: string;
    name: string;
    // ...其他字段
}

export const getPriceConsultPage = (data: object) =>
    post(`${CONSULT_API}/manager/consult-order-price/getPageList`, { data })

// 获取价格咨询概要信息
export const getOrderConsultDetail = ({ id, status }: { id: number, status: number }) => get(`${CONSULT_API}/manager/consult-order-price/detail/${status}/${id}`)

// 获取价格咨询单信息
export const getCommodityListByInquiryId = ({ id, status }: { id: number, status: number }) =>
    get(`${CONSULT_API}/manager/consult-order-price-item/listByInquiryId/${status}/${id}`)

// 获取价格申请单信息
export const getCommodityListByConsultCode = ({ code, status }: { code: string, status: number }) =>
    get(`${CONSULT_API}/manager/consult-order-price-item/listByOrderPriceCode/${status}/${code}`)


//【审批单-查看】-询价商品列表(咨询单id)
export const approveCommodityList = (id: number) =>
    get(`${CONSULT_API}/manager/consult-order-price-item/approval/listByInquiryId/${id}`)

// 【审批单-查看】-概要信息(咨询单id)
export const getOrderConsultApprovalDetail = (id: number) => get(`${CONSULT_API}/manager/consult-order-price/approval/detail/${id}`)

// 审批
export const approvePriceConsult = (data: object) =>
    post(`${CONSULT_API}/manager/consult-order-price/approval/submit`, { data })

// 审批核价
export const applyApprovalPricing = (data: object) =>
    post(`${CONSULT_API}/external/pricing-system/applyBatch`, { data })

// 价格咨询（设备or加减物料）单导出
export const exportPriceConsult = (data: object) => post(`${CONSULT_API}/manager/consult-order-price/consultOrderPriceEqExport`, { data, responseType: 'blob' })

// 下载选型报告
export const downLoadSelectReport = (id: number) => get(`${CONSULT_API}/manager/consult-order-price-item/downloadByFileId/${id}`)

// 导入审批上传文件
export const uploadFile = (data: object) => post(`${CONSULT_API}/manager/consult-price-eq/approval-import/uploadFile`, { data })

export const stopUpload = (params: object) => post(`${CONSULT_API}/manager/consult-price-eq/approval-import/stop`, { params })

export const getSuccessData = (params: object) => post(`${CONSULT_API}/manager/consult-price-eq/approval-import/handleSuccessData`, { params })

export const getImportTemplate = () => get(`${CONSULT_API}/manager/consult-price-eq/approval-import/getTemplateUrl`)

export const getFinalResult = (params: object) => get(`${CONSULT_API}/manager/consult-price-eq/approval-import/getFinalResult`, {params})

export const getFailRecord = (params: object) => get(`${CONSULT_API}/manager/consult-price-eq/approval-import/downloadFailRecord`, { params, responseType: 'blob' })

export const getImportSummary = (params: object) => get(`${CONSULT_API}/manager/consult-price-eq/approval-import/getProgressSummary`, { params })

export const getImportDbCheck = (params: object) => get(`${CONSULT_API}/manager/consult-price-eq/approval-import/getSuccessData`, { params })
