import { get, post, QUOTA_API } from '../request'

const getCategory = () => get(`${QUOTA_API}/salesQuotaProductionCategory/list`)

const getCategoryRelationById = (id: number) => get(`${QUOTA_API}/salesQuotaProductionCategorySeries/getSeries/${id}`)

const getCategorySave = (data: object) => post(`${QUOTA_API}/salesQuotaProductionCategorySeries/save`, { data })

export { getCategory, getCategoryRelationById, getCategorySave }
