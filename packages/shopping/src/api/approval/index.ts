import { ACTIVITI_ADMIN_API, ACTIVITI_API, ADMIN_API, COMMODITY_API, get, post } from '../request'

const getApprovalList = <T = any>(data: object) => post<T>(`${ACTIVITI_API}/activitiFlow/approval/page`, { data })

const getApprovalProgress = <T = any>(params: object) =>
	get<T>(`${ACTIVITI_API}/activitiFlow/approval/getApprovalTaskProgress`, { params })

const getTodoTaskQty = <T = any>(tenantId: string) => get<T>(`${ACTIVITI_API}/activitiFlow/getTodoTaskQty/${tenantId}`)

// 根据流程实例id查询待办任务
const getUserTaskState = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listUserTodoTasks`, { params })

// 根据流程key和业务表id分页查询任务处理记录
const getTaskListPage = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listTasksByInstance`, { params })

// 根据流程实例id查询任务处理单条记录(驳回状态)
const getLatestRejectTaskByInstance = (params: object) =>
	get(`${ACTIVITI_API}/activitiFlow/getLatestRejectTaskByInstance`, { params })

// 办结任务
const setUserTaskComplete = (data: object) => post(`${ACTIVITI_API}/activitiFlow/completeTask`, { data })

const getTemplateInfo = <T = any>(formKey?: React.Key) =>
	get<T>(`${ACTIVITI_API}/actApprovalTemplateDetail/listByFormKey/${formKey}`)

// 商机转移 组织用户树
const listOrgUserTree = (data: object) => post(`${ADMIN_API}/orgUserTree/listOrgUserTree`, { data })

// 查询审批进度配置
const getProgressKeyOfConfigList = <T = any>(processKey?: string) =>
	get<T>(`${ACTIVITI_API}/actApprovalProgressConfig/listByProcessKey/${processKey}`)

// 查询业务分类
const getBusinessSectorListByTenantId = <T = any>(tenantId?: React.Key) =>
	get<T>(`${ACTIVITI_ADMIN_API}/actBusinessSector/getBusinessSectorByTenantId/${tenantId}`)

export {
	getApprovalList,
	getApprovalProgress,
	getTodoTaskQty,
	getUserTaskState,
	getTaskListPage,
	setUserTaskComplete,
	getTemplateInfo,
	listOrgUserTree,
	getLatestRejectTaskByInstance,
	getProgressKeyOfConfigList,
	getBusinessSectorListByTenantId
}

// 获取录入商品审批页详情
export const getCommodityManualApprovalDetail = (manualEntryId: string | number) =>
	get(`${COMMODITY_API}/commodityManualEntry/getCommodityApprovalDetail/${manualEntryId}`)

// 获取录入商品审批页详情
export const getCommodityManualApprovalCenterDetail = (manualEntryId: string | number) =>
    get(`${COMMODITY_API}/commodityManualEntry/getCommodityApprovalDetail/approvalCenter/${manualEntryId}`)

// 根据流程key和innerId获取审批记录
export const getTaskListHistoryPageByInstance = (data: any[]) =>
	post(`${ACTIVITI_API}/activitiFlow/listHistoryTasksByInstances`, { data })

// 查询任务处理记录
export const getTaskListHistoryPage = (data: { businessId?: number; processKeyList?: any }) =>
	post(`${ACTIVITI_API}/activitiFlow/listHistoryTasks`, { data })

//根据用户姓名查询顶级组织下的用户
export const getUsersByNickName = (userName: string) => get(`${ADMIN_API}/users/getRootOrgUsersByNickname/${userName}`)

//审批节点转他人审批
export const transferUserTask = (data: object) => post(`${ACTIVITI_API}/activitiFlow/transferTask`, { data }) 