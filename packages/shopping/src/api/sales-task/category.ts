import { get, QUOTA_MANAGER_API } from '../request'

const getCategory = () => get(`${QUOTA_MANAGER_API}/salesQuotaProductionCategory/list`)

const getCategoryRelationById = (id: number) =>
	get(`${QUOTA_MANAGER_API}/salesQuotaProductionCategorySeries/getSeries/${id}`)

export { getCategory, getCategoryRelationById }
