import { get, post, put, CONSULT_API, ORDER_API, ADMIN_API } from '@/api/request'
//生产计划-生产任务列表
export const getProductionTaskList = (data: any) => post(`${ORDER_API}/orderProductionTaskDetail/productionTaskList`, { data })

// 生产计划-返包维护列表
export const getReturnPackageMaintenanceList = (data: any) => post(`${ORDER_API}/orderProductionTaskDetail/returnPackageMaintenanceList`, { data })

// 生产计划-简要信息
export const getProductionTaskBriefDetailById = (id: number) => get(`${ORDER_API}/orderProductionTaskDetail/brief/${id}`)

// 生产计划-详细信息
export const getProductionTaskDetailById = (id: number) => get(`${ORDER_API}/orderProductionTaskDetail/detail/${id}`)

// 生产计划-下达产线
export const productionLineReach = (data: object) => post(`${ORDER_API}/orderProductionTaskDetail/productionLineReach`, { data })

// 生产计划-驳回
export const rejectProductionLine = (data: object) => put(`${ORDER_API}/orderProductionTaskDetail/reject`, { data })

// 生产计划-文件下载
export const produceTaskFileDownById = (id: number) => get(`${ORDER_API}/orderProductionTaskDetail/downloadFile/${id}`)

// 生产计划-指派基地回显
export const assignBaseViewById = (id: number) => get(`${ORDER_API}/orderProductionTaskDetail/assignBaseView/${id}`)

// 生产计划-指派基地
export const assignBase = (data: object) => post(`${ORDER_API}/orderProductionTaskDetail/assignBase`, { data })

// 生产计划-下达产线回显
export const getProductionLineView = (id: number) => get(`${ORDER_API}/orderProductionTaskDetail/productionLineView/${id}`)

// 指派基地列表 
export const getAssignBaseList = (data: object) => post(`${ORDER_API}/orderProductionTaskDetail/assignBaseList`, { data })

// 批量下达产线
export const batchProductionLineReach = (data: object) => post(`${ORDER_API}/orderProductionTaskDetail/batchProductionLineReach`, { data })

// 批量指派基地
export const batchAssginBase = (data: object) => post(`${ORDER_API}/orderProductionTaskDetail/batchAssignBase`, { data })

// 生产计划-返包维护
export const maintainUploadFile = (data: object) => post(`${ORDER_API}/orderProductionTaskDetail/maintain`, { data })

// 文件下载，
export const downLoadFileById = (data: object) => post(`${ORDER_API}/orderProductionTaskDetail/downloadFile`, { data, timeout: 1800000, responseType: 'blob' })

// 获取组织信息列表
export const getOrgInfoList = (data: object) => post(`${ADMIN_API}/org/getOrgInfoList`, { data })