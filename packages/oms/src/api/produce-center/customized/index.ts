import { get, post, put, CONSULT_API, ORDER_API, ADMIN_API } from '@/api/request'

// 非标定制-技术开发分页列表
export const nonstandardCustomizedTechDevPageList = (data: object) => post(`${ORDER_API}/orderProductionTaskNonstandardCustomized/nonstandardCustomizedTechDevPageList`, { data })

// 非标定制-物料采购分页列表
export const nonstandardCustomizedMaterialProcurementPageList = (data: object) => post(`${ORDER_API}/orderProductionTaskNonstandardCustomized/nonstandardCustomizedMaterialProcurementPageList`, { data })

// 获取生产任务明细（适用于操作-图纸文件）
export const getTaskDetailForSubmitGraphicFiles = (orderProductionTaskId: number) => get(`${ORDER_API}/orderProductionTaskNonstandardCustomized/getTaskDetailForSubmitGraphicFiles/${orderProductionTaskId}`)

//技术开发-技术要求
export const getTechDevTechnicalRequirement = (orderProductionTaskId: number) => get(`${ORDER_API}/orderProductionTaskNonstandardCustomized/getTechDevTechnicalRequirement/${orderProductionTaskId}`)

// 物料采购-长线物料详情
export const longTermMaterialDetail = (orderProductionTaskId: number) => get(`${ORDER_API}/orderProductionTaskNonstandardCustomized/longTermMaterialDetail/${orderProductionTaskId}`)

// 物料采购-简要
export const materialProcurementBrief = (orderProductionTaskId: number) => get(`${ORDER_API}/orderProductionTaskNonstandardCustomized/materialProcurementBrief/${orderProductionTaskId}`)

// 物料采购-详情
export const materialProcurementDetail = (orderProductionTaskId: number) => get(`${ORDER_API}/orderProductionTaskNonstandardCustomized/materialProcurementDetail/${orderProductionTaskId}`)

// 提交图纸文件
export const submitGraphicFiles = (data: object) => post(`${ORDER_API}/orderProductionTaskNonstandardCustomized/submitGraphicFiles`, { data })

// 提交长线物料
export const submitLongTermMaterial = (data: object) => post(`${ORDER_API}/orderProductionTaskNonstandardCustomized/submitLongTermMaterial`, { data })

// 技术开发-简要
export const techDevBrief = (orderProductionTaskId: number) => get(`${ORDER_API}/orderProductionTaskNonstandardCustomized/techDevBrief/${orderProductionTaskId}`)

// 技术开发-详情
export const techDevDetail = (orderProductionTaskId: number) => get(`${ORDER_API}/orderProductionTaskNonstandardCustomized/techDevDetail/${orderProductionTaskId}`)


