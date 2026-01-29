import { get, post, put, FINANCE_API, CHANNEL_API, CONSULT_API, COMMODITY_API, ACTIVITI_API, OPPTY_API } from '@/api/request'

// 价格咨询单列表
export const getPriceConsultPage = (data: object) => post(`${CONSULT_API}/manager/consult-order-price/getPageList`, { data })

// 获取价格咨询详细信息
export const getOrderConsultDetail = (id: number) => get(`${CONSULT_API}/manager/consult-order-price/detail/${id}`)
// export const getOrderConsultApprovalDetail = (id: number) => get(`${CONSULT_API}/manager/consult-order-price/approval/detail/${id}`)
// 获取价格咨询单信息
export const getCommodityListByInquiryId = (id: number) => get(`${CONSULT_API}/manager/consult-order-price-item/listByInquiryId/${id}`)

// 获取价格申请单信息
export const getCommodityListByConsultCode = (code: string) => get(`${CONSULT_API}/manager/consult-order-price-item/listByOrderPriceCode/${code}`)

export const approvePriceConsult = (id: number, data: object) => post(`${CONSULT_API}/manager/consult-order-price/audit/${id}`, { data })

export const getApproveCommodityList = (id: number) => get(`${CONSULT_API}/manager/consult-order-price-item/approval/listByInquiryId/${id}`)

export const getCommodityListOfPriceConsult = (params: object) => get(`${COMMODITY_API}/commodity/commodityPageForConsultOrder`, { params })
// 对接中台商品
export const getBaanCommodity = (data: object) => post(`${CONSULT_API}/external/bi/getBaanCommodity`, { data })
// 非定制商品生产编码
export const getBannForUncustomed = (data: object) => post(`${CONSULT_API}/external/bi/getBaanCommodityForNonCustomized`, { data })

export const exportPriceConsult = (data: object) => post(`${CONSULT_API}/manager/consult-order-price/consultOrderPriceExport`, { data, responseType: 'blob' })

export const getReplyRecord = (data: object) => post(`${CONSULT_API}/manager/consultOrderPriceReplyRecord/list`, { data })

export const getTaskFieldsPermission = (id: string) => get(`${ACTIVITI_API}/actFormFieldPermission/getTodoTaskEditableFields/${id}`)

export const applyApprovalPricing = (data: object) => post(`${CONSULT_API}/external/pricing-system/applyBatch`, { data })

// 模板导入
export const uploadMaterialImportFile = (data: object) => post(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/executeImport`, { data })

// 导入成功数据
export const getMaterialImportSuccessData = (params: object) => get(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/getSuccessData`, { params })
// 导入失败数据
export const getMaterialFailData = (params: object) => get(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/downloadFailRecord`, { params, responseType: 'blob' })
// 加减物料明细导入模板
export const getMaterialImportFileTemplate = () => get(`${CONSULT_API}/manager/consult-order-price-item-material-details/import/templateUrl`)

// 校验查看引用咨询单权限
export const getReferDetailPermission = (data: object) => post(`${CONSULT_API}/manager/consult-order-price/checkOtherConsultPermission`, { data })

export const getOpptyDetail = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })
