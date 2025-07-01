import { get, post, put, API, ADMIN_API} from '@/api/request'

// 产品线列表
export const ProductLineList = (data: object) => post(`${API}/commodityProductLine/page`, { data })

// 角色列表
export const roleList = (params: object) => get(`${ADMIN_API}/roles/page`, { params })

// export const ProductLineList = (params: object) => get(`${ADMIN_API}/roles/page`, { params })



