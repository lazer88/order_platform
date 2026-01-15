import { ACTIVITI_ADMIN_API, ACTIVITI_API, ADMIN_API, get, post } from '../request'

// 审批中心分页数据
export const getApprovalList = <T = any>(data: object) =>
	post<T>(`${ACTIVITI_API}/activitiFlow/approval/page`, { data })

// 审批进度
export const getApprovalProgress = <T = any>(params: object) =>
	get<T>(`${ACTIVITI_API}/activitiFlow/approval/getApprovalTaskProgress`, { params })

// 待审批数量
export const getTodoTaskQty = <T = any>(tenantId: string) =>
	get<T>(`${ACTIVITI_API}/activitiFlow/getTodoTaskQty/${tenantId}`)

// 根据流程实例id查询待办任务
export const getUserTaskState = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listUserTodoTasks`, { params })

// 根据流程key和业务表id分页查询任务处理记录
export const getTaskListPage = (params: object) => get(`${ACTIVITI_API}/activitiFlow/listTasksByInstance`, { params })

// 办结任务
export const setUserTaskComplete = (data: object) => post(`${ACTIVITI_API}/activitiFlow/completeTask`, { data })

export const getTemplateInfo = <T = any>(formKey?: React.Key) =>
	get<T>(`${ACTIVITI_API}/actApprovalTemplateDetail/listByFormKey/${formKey}`)

// 商机转移 组织用户树
export const listOrgUserTree = (data: object) => post(`${ADMIN_API}/orgUserTree/listOrgUserTree`, { data })

// 查询审批进度配置
export const getProgressKeyOfConfigList = <T = any>(processKey?: string) =>
	get<T>(`${ACTIVITI_API}/actApprovalProgressConfig/listByProcessKey/${processKey}`)

export const getBusinessSectorListByTenantId = <T = any>(tenantId?: React.Key) =>
	get<T>(`${ACTIVITI_ADMIN_API}/actBusinessSector/getBusinessSectorByTenantId/${tenantId}`)

//根据用户姓名查询顶级组织下的用户
export const getUsersByNickName = (userName: string) => get(`${ADMIN_API}/users/getRootOrgUsersByNickname/${userName}`)

//审批节点转他人审批
export const transferUserTask = (data: object) => post(`${ACTIVITI_API}/activitiFlow/transferTask`, { data }) 