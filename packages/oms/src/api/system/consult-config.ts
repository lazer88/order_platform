import { get, post, put, CONSULT_API } from '@/api/request'

// 新增修改 咨询单派单规则
export const saveSendConsultConfig = (data: object) => post(`${CONSULT_API}/manager/consultDispatchRule/save`, { data })

// 咨询单派单规则分页列表查询
export const getSendConsultConfigPage = (data: object) =>
	post(`${CONSULT_API}/manager/consultDispatchRule/page`, { data })

// 删除咨询单派单规则
export const delSendConsultConfig = (id: number) => get(`${CONSULT_API}/manager/consultDispatchRule/remove/${id}`)

// 咨询单派单规则详情
export const getSendConsultConfig = (id: number) => get(`${CONSULT_API}/manager/consultDispatchRule/detail/${id}`)

// 新增修改 咨询单所属组织维护
export const saveConsultSeriesMaintenance = (data: object) =>
	put(`${CONSULT_API}/manager/consultSeriesMaintenance/saveOrUpdate`, { data })

//  咨询单所属组织详情
export const getConsultSeriesMaintenanceDetail = (id: number) =>
	get(`${CONSULT_API}/manager/consultSeriesMaintenance/detail/${id}`)

// 咨询单所属组织列表分页
export const getConsultSeriesMaintenancePage = (data: object) =>
	post(`${CONSULT_API}/manager/consultSeriesMaintenance/pageList`, { data })

// 咨询单所属组织数据删除
export const delConsultSeriesMaintenance = (id: number) =>
	put(`${CONSULT_API}/manager/consultSeriesMaintenance/removeById/${id}`)

// 批量删除派单规则
export const batchDelDispatchRule = (data: React.Key[]) => post(`${CONSULT_API}/manager/consultDispatchRule/remove/batch`, { data })