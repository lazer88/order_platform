
import { get, post, put, CONSULT_API, TOOL_API, ADMIN_API } from '@/api/request'

// 列表
export const getPage = (params: object) => get(`/gree-business-order-tool/admin-api/v1/operationLog/page`, { params })

// 明细
export const getLogDetail = (id: number | string) => get(`/gree-business-order-tool/admin-api/v1/operationLog/detail?id=${id}`)

// 顶级组织数据列表
export const getTopOrgList = () => get(`${ADMIN_API}/org/getTopOrgList`)
