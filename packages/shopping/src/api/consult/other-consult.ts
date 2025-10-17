import { get, post, del, put, COMMODITY_API,OPPTY_API, CONSULT_API } from '@/api/request'


// 获取格力已启用状态商品范围的类目树
// export const getCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeByGreeEnableCommodity`)
export const getCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeWithinUserProductLinePermissionsV2`)


// 根据条件查询【商机-我负责的-我协同的-我创建的列表】范围内的分页数据
export const pageByUserId = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/pageByUserId`, { data })

// 获取商品分页（适用于咨询单）V2，商品表单表查询
export const commodityPageForConsultOrderV2 = (params: object) => get(`${COMMODITY_API}/commodity/commodityPageForConsultOrderV2`, { params })

// 根据商机id查询信息(订单用)
export const getOpptyInfoById = (id: number) => post(`${OPPTY_API}/pc/opptyInfo/getOpptyInfoById/${id}`)


// 根据商机id查询项目信息(订单用)
export const getProjectInfoByParam = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectInfoByParam`, { data })


// 根据当前用户权限获取项目/商机的分页列表
export const getProjectAndOpptyPageByUserId = (data: object) => post(`${OPPTY_API}/pc/opptyProjectInfo/getProjectAndOpptyPageByUserId`, { data })

//产品选型 技术咨询-存草稿
export const saveConsultTechnologyDraft = (data: object) => post(`${CONSULT_API}/client/consultTechnology/saveConsultTechnologyDraft`, { data })

//产品选型 技术咨询新建或保存后提交
export const saveAndSubmitConsultTechnology = (data: object) => post(`${CONSULT_API}/client/consultTechnology/saveAndSubmitConsultTechnology`, { data })

//内部审批
export const deliveryInnerSubmit = (data: object) => post(`${CONSULT_API}/client/second-order-consult/deliveryInnerApprovalSubmit`, { data })