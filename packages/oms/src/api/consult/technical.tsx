import { get, post, put, CONSULT_API,  OPPTY_API, COMMODITY_API, ADMIN_API } from '@/api/request'

// 技术咨询单分页列表查询
export const consultTechnologyPage = (data: object) => post(`${CONSULT_API}/manager/consultTechnology/page`, { data })

// 接单
export const receiveOrder = (data: object) => post(`${CONSULT_API}/manager/consultTechnology/receiveOrder`, { data })

// 技术咨询单审批，通过时完成本次审批节点
export const technologyApprovalCompleteTask = (data: object) => put(`${CONSULT_API}/manager/consultTechnology/technologyApprovalCompleteTask`, { data })

//咨询单审批，通过时完成本次审批节点
export const consultApprove = (data: object) => put(`${CONSULT_API}/manager/consultTechnology/technologyApprovalCompleteTask`, { data })

// 根据咨询单id查询技术咨询详情
// export const getDetailById = (id: number) => get(`${CONSULT_API}/manager/consultTechnology/viewTechnologicalConsult/${id}`, )

// 根据商机id查询信息(订单用)
export const getOpptyInfoById = (id: number) => post(`${OPPTY_API}/pc/opptyInfo/getOpptyInfoById/${id}`)

// 根据商机id查询项目信息(订单用)
export const getProjectInfoByParam = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

// 根据咨询单id查询技术咨询详情 (审批)
export const viewTechnologicalConsult = (id: number | string) => get(`${CONSULT_API}/manager/consultTechnology/viewTechnologicalConsult/${id}`)

// 根据咨询单id查询技术咨询详情 (查看)
export const checkTechnologicalConsult = (id: number | string) => get(`${CONSULT_API}/manager/consultTechnology/detail/${id}`)

export const getOpptyProjectInfoDetail = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })

// 获取格力已启用状态商品范围的类目树
export const getCommodityCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeByGreeEnableCommodity`)

// 中台baan商品
export const getBaanCommodity = (data: object) => post(`${CONSULT_API}/external/bi/getBaanCommodity`, { data })

// 指派他人接单
export const assignReceiverOrder = (data: Object) => post(`${CONSULT_API}/manager/consultTechnology/assignReceiverOrder`, { data })

// 技术咨询（待接单）驳回操作
export const rejectApprove = (data: Object) => put(`${CONSULT_API}/manager/consultTechnology/pending-approval-reject`, { data })

// 咨询单商品型号校验
export const checkModelForConsultOrder = (params: object) => get(`${COMMODITY_API}/commodity/checkModelForConsultOrder`, { params })

// 导出
export const getTechnologyExport = (data: object) =>
	post(`${CONSULT_API}/manager/consultTechnology/export`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

// 获取所有类目树
export const getCommodityCategoryTreeV3 = () =>
	get(`${COMMODITY_API}/commodityCategory/getCategoryTreeWithinUserProductLinePermissionsV2`)

// export const getDepartmentalSupervisionOrgTreeList = (data: object) =>
// 	post(`${ADMIN_API}/org/getDepartmentalSupervisionOrgTreeList`, { data })

// export const getDepartmentalSupervisionOrgTreeList = (data: object) =>
// 	post(`${ADMIN_API}/org/getDepartmentalSupervisionOrgTreeList`, { data })
export const getCompanyOrgTreeList = () =>
	get(`${ADMIN_API}/org/getCompanyOrgTreeList`)

