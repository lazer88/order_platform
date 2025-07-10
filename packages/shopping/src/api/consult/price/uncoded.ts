import {
    get,
    post,
    CONSULT_API,
    put,
    ADMIN_API,
} from '@/api/request'

// 定义类型
export interface TypeADataItem {
    id: string;
    name: string;
    // ...其他字段
}

export const getPriceConsultPage = (data: object) =>
    post(`${CONSULT_API}/client/consult-price-wbm/getPageList`, { data })

//列表提交按钮
export const submitPriceConsult = ({ status, id }: { status: number, id: number }) => post(`${CONSULT_API}/client/consult-price-wbm/submit/${status}/${id}`)

//列表删除按钮
export const delPriceConsult = ({ id, status }: { id: number, status: number }) => put(`${CONSULT_API}/client/consult-price-wbm/deleteById/${status}/${id}`)

// 新增价格咨询单
export const submitCreatePriceConsult = (data: object) =>
    post(`${CONSULT_API}/client/consult-price-wbm/create`, { data })

// 编辑价格咨询单
export const updatePriceConsult = (data: object) => put(`${CONSULT_API}/client/consult-price-wbm/update`, { data })

// 获取价格咨询概要信息
export const getOrderConsultDetail = ({ id, status }: { id: number, status: number }) => get(`${CONSULT_API}/client/consult-price-wbm/summary/${status}/${id}`)

// 获取价格咨询单信息
export const getCommodityListByInquiryId = ({ id, status }: { id: number, status: number }) =>
    get(`${CONSULT_API}/client/consult-price-wbm/inquiryCommodityList/${status}/${id}`)

// 获取价格申请单信息
export const getCommodityListByConsultCode = ({ code, status }: { code: string, status: number }) =>
    get(`${CONSULT_API}/client/consult-price-wbm/listByOrderPriceCode/${status}/${code}`)


//【审批单-查看】-询价商品列表(咨询单id)
export const approveCommodityList = (id: number, params: object) =>
    get(`${CONSULT_API}/client/consult-price-wbm/approval/inquiryCommodityList/${id}`, {params})

// 【审批单-查看】-概要信息(咨询单id)
export const getOrderConsultApprovalDetail = ( id: number) => get(`${CONSULT_API}/client/consult-price-wbm/approval/summary/${id}`)


// 审批
export const approvePriceConsult = (data: object) =>
    post(`${CONSULT_API}/client/consult-price-wbm/approval/submit`, { data })

// 有编码物料询价-列表-导入-下载模板
export const getTemplateFileTemplate = () => get(`${CONSULT_API}/client/consult-price-wbm/list/import/templateUrl`)

export const uploadMaterialImportFile = (data: object) => post(`${CONSULT_API}/client/consult-price-wbm/list/import/executeImport`, { data })

export const getMaterialImportSuccessData = (params: object) => get(`${CONSULT_API}/client/consult-price-wbm/list/import/getSuccessData`, { params })

export const getMaterialFailData = (params: object) => get(`${CONSULT_API}/client/consult-price-wbm/list/import/downloadFailRecord`, { params, responseType: 'blob' })

// 有编码物料询价-新增-导入-下载模板
export const getCreateTemplateFileTemplate = () => get(`${CONSULT_API}/client/consult-price-wbm/create/import/templateUrl`)

export const uploadCreateMaterialImportFile = (data: object) => post(`${CONSULT_API}/client/consult-price-wbm/create/import/executeImport`, { data })

export const getCreateMaterialImportSuccessData = (params: object) => get(`${CONSULT_API}/client/consult-price-wbm/create/import/getSuccessData`, { params })

export const getCreateMaterialFailData = (params: object) => get(`${CONSULT_API}/client/consult-price-wbm/create/import/downloadFailRecord`, { params, responseType: 'blob' })

// 审批核价
export const applyApprovalPricing = (data: object) =>
    post(`${CONSULT_API}/external/pricing-system/applyPricingForWbm`, { data })

export const editMaterialInfo = (data: object) => put(`${CONSULT_API}/client/consult-price-wbm/approval/editMaterialInfo`, { data })

export const getMateralInfoAnswer = () => post(`${ADMIN_API}/orgUserTree/getDeptOrgUserTree`)

export const editConsultInfo = (data: object) => put(`${CONSULT_API}/client/consult-price-wbm/approval/editConsultInfo`, { data })

export const applyAndSubmit = (data: object) => post(`${CONSULT_API}/external/signing/applyPricingForWbm`, { data })

export const exportPriceConsult = (data: object) => post(`${CONSULT_API}/client/consult-price-wbm/consultOrderPriceWbmExport`, { data, responseType: 'blob' })

export const listApplyAndSubmit = (data: object) => post(`${CONSULT_API}/client/consult-price-wbm/submit-and-pricing`, { data })

export const downLoadfile = (id: number) => get(`${CONSULT_API}/client/consult-price-wbm/downloadByFileId/${id}`, {responseType: 'blob'})