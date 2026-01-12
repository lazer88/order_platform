import { ADMIN_API, del, get, post, QUOTA_API } from '../request'

const getSalesTaskPage = (data: object) => post(`${QUOTA_API}/salesQuota/page`, { data })

const getSalesTaskInfoById = (id: number) => get(`${QUOTA_API}/salesQuotaDetail/list/${id}`)

const getPeriodicitySalesTaskInfo = <T = any>(data: object) =>
	post<T>(`${QUOTA_API}/salesQuotaDetailTemplatePeriod/detail`, { data })

const getIndicatorsSalesTaskInfo = (data: object) =>
	post(`${QUOTA_API}/salesQuotaDetailTemplateMultiIndicator/detail`, { data })

const getSalesTaskDeleteById = (id: number) => del(`${QUOTA_API}/salesQuota/deleteById/${id}`)

const getSalesTaskDetail = <T = any>(id: number) => get<T>(`${QUOTA_API}/salesQuota/getEditInfo/${id}`)

const getSalesTaskOnly = (data: object) => post(`${QUOTA_API}/salesQuota/validateUniqueness`, { data })

const getSalesTaskImportTemplate = (params: object) => get(`${QUOTA_API}/salesQuotaImport/getTemplateUrl`, { params })

const getSalesTaskImportByPeriod = (data: object) => post(`${QUOTA_API}/salesQuotaImport/period/upload`, { data })

const getSalesTaskImportByMultiIndicator = (data: object) =>
	post(`${QUOTA_API}/salesQuotaImport/multiIndicator/upload`, { data })

const getSalesTaskImportSuccessData = (params: object) =>
	get(`${QUOTA_API}/salesQuotaImport/getSuccessDataList`, { params })

const getSalesTaskImportFailData = (params: object) =>
	get(`${QUOTA_API}/salesQuotaImport/downloadFailList`, { params, responseType: 'blob', timeout: 1000 * 60 * 5 })

const getSalesTaskSave = (data: object) => post(`${QUOTA_API}/salesQuota/save`, { data })

const getSalesTaskRelease = (data: object) => post(`${QUOTA_API}/salesQuota/issue`, { data })

const getUserInfoById = (id: number) => get(`${ADMIN_API}/users/getUserInfoForQuota/${id}`)

export {
	getSalesTaskPage,
	getSalesTaskInfoById,
	getPeriodicitySalesTaskInfo,
	getIndicatorsSalesTaskInfo,
	getSalesTaskDeleteById,
	getSalesTaskDetail,
	getSalesTaskOnly,
	getSalesTaskImportTemplate,
	getSalesTaskImportByPeriod,
	getSalesTaskImportByMultiIndicator,
	getSalesTaskImportSuccessData,
	getSalesTaskImportFailData,
	getSalesTaskSave,
	getSalesTaskRelease,
	getUserInfoById
}
