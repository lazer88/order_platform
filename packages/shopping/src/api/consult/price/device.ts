import {
    get,
    post,
    del,
    CONSULT_API,
    put,
} from '@/api/request'

// 定义类型
export interface TypeADataItem {
    id: string;
    name: string;
    // ...其他字段
}

export const getPriceConsultPage = (data: object) =>
    post(`${CONSULT_API}/client/consultOrderPrice/getPageList`, { data })

//列表提交按钮
export const submitPriceConsult = ({ status, id }: { status: number, id: number }) => post(`${CONSULT_API}/client/consultOrderPrice/submit/${status}/${id}`)

//列表删除按钮
export const delPriceConsult = ({ id, status }:{ id: number, status: number }) => put(`${CONSULT_API}/client/consultOrderPrice/deleteById/${status}/${id}`)

// 新增价格咨询单
export const submitCreatePriceConsult = (data: object) =>
    post(`${CONSULT_API}/client/consultOrderPrice/create`, { data })

// 编辑价格咨询单
export const updatePriceConsult = (data: object) => put(`${CONSULT_API}/client/consultOrderPrice/update`, { data })

// 获取价格咨询概要信息
export const getOrderConsultDetail = ({ id, status }: { id: number, status: number }) => get(`${CONSULT_API}/client/consultOrderPrice/detail/${status}/${id}`)

// 获取价格咨询单信息
export const getCommodityListByInquiryId = ({ id, status }: { id: number, status: number }) =>
    get(`${CONSULT_API}/client/consultOrderPriceItem/listByInquiryId/${status}/${id}`)

// 获取价格申请单信息
export const getCommodityListByConsultCode = ({ code, status }: { code: string, status: number }) =>
    get(`${CONSULT_API}/client/consultOrderPriceItem/listByOrderPriceCode/${status}/${code}`)


//【审批单-查看】-询价商品列表(咨询单id)
export const approveCommodityList = (id: number) =>
    get(`${CONSULT_API}/client/consultOrderPriceItem/approval/listByInquiryId/${id}`)

// 【审批单-查看】-概要信息(咨询单id)
export const getOrderConsultApprovalDetail = (id: number) => get(`${CONSULT_API}/client/consultOrderPrice/approval/detail/${id}`)

// 审批
export const approvePriceConsult = (data: object) =>
    post(`${CONSULT_API}/client/consultOrderPrice/approval/submit`, { data })

// 审批核价
export const applyApprovalPricing = (data: object) =>
    post(`${CONSULT_API}/external/pricing-system/applyBatch`, { data })


export const downLoadSelectReport = (id: number) => get(`${CONSULT_API}/client/consultOrderPriceItem/downloadByFileId/${id}`, { responseType: 'blob' })