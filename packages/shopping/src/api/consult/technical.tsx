import { get, post, del, OAUTH, ADMIN_API, CONSULT_API, COMMODITY_API, OPPTY_API, put, ACTIVITI_API } from '@/api/request'

// 技术咨询单分页列表查询
export const consultTechnologyPage = (data: object) => post(`${CONSULT_API}/client/consultTechnology/page`, {data})

// 获取商品分页（适用于咨询单）V2，商品表单表查询
export const commodityPageForConsult = (params: object) => get(`${COMMODITY_API}/commodity/commodityPageForConsultOrderV2`, { params })

// 根据指定用户获取项目分页列表=
export const pageByUserId = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/pageByUserId`, data)

// 技术咨询-产品选型存草稿
export const draftSaveConsult = (data: object) => post(`${CONSULT_API}/client/consultTechnology/saveConsultTechnologyDraft`, { data })

// 技术咨询-产品选型新建或保存后提交
export const saveConsult = (data: object) => post(`${CONSULT_API}/client/consultTechnology/saveAndSubmitConsultTechnology`, { data })

// 获取编辑技术咨询单详情
export const getConsult = (id: number | string) => get(`${CONSULT_API}/client/consultTechnology/editConsultTechnologyDetail/${id}`)

// 根据咨询单id查询技术咨询单详情
export const getDetailConsult = (id: number | string) => get(`${CONSULT_API}/client/consultTechnology/viewConsultTechnologyDetail/${id}`)

// 查询项目详情信息
// export const getOpptyProjectInfoDetail = (id: number | string) => get(`${OPPTY_API}/pc/opptyProjectInfo/getOpptyProjectInfoDetail/${id}`)

// 根据商机id查询项目信息(订单用)
export const getOpptyProjectInfoDetail = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

// 根据id删除草稿数据
export const deleteById = (id: number | string) => put(`/gree-business-order-consult/consult-api/v1/client/consultTechnology/deleteById/${id}`)

// 价格咨询，咨询货期时,删除价格咨询数据
export const delByIdAndItemId = (data: object) => put(`${CONSULT_API}/client/consultTechnology/delByIdAndItemId`, { data })

// 获取技术咨询-待提交状态-咨询货期，转换货期咨询数据
export const getConvertDeliveryData = (data: object) => post(`${CONSULT_API}/client/consultTechnology/getConvertDeliveryData`, { data })

// 查询技术咨询-答复记录列表
export const getReplyList = (data: object) => post(`${CONSULT_API}/consultTechnologyReplyRecord/list`, { data })

// 根据咨询单id查询技术咨询单详情（新建价格咨询用）
export const getConvertOrderPriceData = (id: number | string) => get(`${CONSULT_API}/client/consultTechnology/getConvertOrderPriceData/${id}`)

// 根据咨询单id查询技术咨询详情
export const viewTechnologicalConsult = (id: number | string) => get(`/gree-business-order-consult/consult-api/v1/client/consultTechnology/viewTechnologicalConsultForMangerApproval/${id}`)

// 根据咨询单id查询技术咨询详情 (查看)
export const checkTechnologicalConsult = (id: number | string) => get(`${CONSULT_API}/manager/consultTechnology/detail/${id}`)

// 根据商机id查询信息(订单用)
export const getOpptyInfoById = (id: number) => post(`${OPPTY_API}/pc/opptyInfo/getOpptyInfoById/${id}`)

// 根据商机id查询项目信息(订单用)
export const getProjectInfoByParam = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

//咨询单审批，通过时完成本次审批节点
export const consultApprove = (data: object) => put(`${CONSULT_API}/client/consultTechnology/technologyApprovalCompleteTaskForManger`, { data })

// 获取商品分页（适用于咨询单）V3，产品机型交互
export const commodityPageForConsultOrderV3 = (params: object) =>
	get(`${COMMODITY_API}/commodity/commodityPageForConsultOrderV3`, { params })

// 获取商品分页（适用于咨询单）V2，产品机型交互
export const commodityPageForConsultOrderV2 = (params: object) =>
	get(`${COMMODITY_API}/commodity/commodityPageForConsultOrderV2`, { params })

// 获取格力已启用状态商品范围的类目树
export const getCommodityCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeByGreeEnableCommodity`)

// 技术咨询单审批，通过时完成本次审批节点
export const technologyApprovalCompleteTaskInner = (data: object) => post(`${CONSULT_API}/client/consultTechnology/innerApprovalSubmit`, { data })

// 根据流程key和业务表id分页查询任务处理记录
export const getHistoryListPage = (data: object) => post(`${ACTIVITI_API}/activitiFlow/listHistoryTasksByInstances`, { data })

// 根据id和流程key List获取审批记录
export const getConsultListPage = (data: object) => post(`${ACTIVITI_API}/activitiFlow/listHistoryTasks`, { data })

// 用户信息（用于咨询单）
export const getConstultUserDetail = (id: number) => get(`${ADMIN_API}/users/getUserInfoForConsult/${id}`)

// 技术咨询单审批，通过时完成本次审批节点(管理端审批)
export const technologyApprovalCompleteTask = (data: object) => put(`${CONSULT_API}/client/consultTechnology/technologyApprovalCompleteTaskForManger`, { data })

// 咨询单商品型号校验
export const checkModelForConsultOrder = (params: object) => get(`${COMMODITY_API}/commodity/checkModelForConsultOrder`, { params })

// 派单规则校验
export const checkDispatchRuler = (data: object) => post(`${CONSULT_API}/client/consultDispatchRule/checkDispatchRuler`, { data })

// 单个评价审批单据
export const singleEvaluation = (data: object) => post(`${CONSULT_API}/client/consultTechnology/singleEvaluation`, { data })

// 批量评价审批单据
export const batchEvaluation = (data: object) => post(`${CONSULT_API}/client/consultTechnology/batchEvaluation`, { data })

// 分页查询带核价信息的产品选型技术咨询单
export const pageListWithPricing = (data: object) => post(`${CONSULT_API}/client/consultTechnology/pageListWithPricing`, { data })

