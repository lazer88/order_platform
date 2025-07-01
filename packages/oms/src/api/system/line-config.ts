import { get, post, put, TOOL_ADMIN_API, CHANNEL_API, CUSTOMER_API, ACTIVITI_API } from '@/api/request'

// 分页查询
export const getPageSize = (params: object) => get(`${TOOL_ADMIN_API}/toolLink/page`, { params })

// 查询历史版本
export const getVersion = (params: object) => get(`${TOOL_ADMIN_API}/toolLinkVersion/pageByLinkId`, { params })

// 获取默认链路
export const getDefaultLink = () => get(`${TOOL_ADMIN_API}/toolLinkVersion/getDefaultLink`)

// 查询公司
export const getTreesFromUsageScenario = (params: object) =>
	get(`${CHANNEL_API}/channelOutletsQuery/getTreesFromUsageScenario`, { params })

// 查询客户
export const getParentCustomerList = () => get(`${CUSTOMER_API}/customer/getParentCustomerList`)

// 查询审批流
export const getProcessKey = (params: object) => get(`${ACTIVITI_API}/actApproval/listByRootOrgId`, { params })

// 查询最新版本链路信息
export const getNewVersionInfo = <T = any>(params: object) =>
	get<T>(`${TOOL_ADMIN_API}/toolLinkVersion/detailByLinkId`, { params })

// 查询历史版本链路信息
export const getHistoryVersionInfo = <T = any>(params: object) =>
	get<T>(`${TOOL_ADMIN_API}/toolLinkVersion/detailByLinkVersionId`, { params })

// 查询可配置节点
export const getLinkNodeList = <T = any>() => get<T>(`${TOOL_ADMIN_API}/toolLinkNode/listCanDragToolLinkNodes`)

// 新增&编辑业务链路
export const getCreateUpdateLinkNode = (data: object) =>
	post(`${TOOL_ADMIN_API}/toolLinkVersion/operationLinkVersion`, { data })

// 查询已配置链路用户
export const getSpecifiedFieldValue = (data: object) =>
	post(`${TOOL_ADMIN_API}/toolLinkVersionConditionConfig/getSpecifiedFieldValue`, { data })
