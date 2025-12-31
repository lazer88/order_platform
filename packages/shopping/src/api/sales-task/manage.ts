import { QUOTA_API, get, post, put } from '@/api/request'

const getSalesTaskPage = (data: object) => post(`${QUOTA_API}/salesQuotaDetail/page`, { data })

const getPeriodicitySalesTaskInfo = <T = any>(data: object) =>
	post<T>(`${QUOTA_API}/salesQuotaDetailTemplatePeriod/detail`, { data })

const getIndicatorsSalesTaskInfo = <T = any>(data: object) =>
	post<T>(`${QUOTA_API}/salesQuotaDetailTemplateMultiIndicator/detail`, { data })

const getSalesTaskAccept = (id: number) => put(`${QUOTA_API}/salesQuotaDetail/acceptTask/${id}`)

const getSalesTaskCommodity = <T = any>(id: number) =>
	get<T>(`${QUOTA_API}/salesQuotaProductionCategorySeries/getSeries/${id}`)

export {
	getSalesTaskPage,
	getPeriodicitySalesTaskInfo,
	getIndicatorsSalesTaskInfo,
	getSalesTaskAccept,
	getSalesTaskCommodity
}
