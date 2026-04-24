import { get, post, put, CONSULT_API,  OPPTY_API, COMMODITY_API, ORDER_API_V2 } from '@/api/request'

// 商用工具咨询单分页列表查询
// /gree-business-order-consult/admin-api/v1/manager/consultCommercialTool/page
export const consultCommercialToolPage = (data: object) => post(`${CONSULT_API}/manager/consultCommercialTool/page`, { data })

// 商用工具咨询（待接单）驳回操作
// /gree-business-order-consult/admin-api/v1/manager/consultCommercialTool/pending-approval-reject
export const consultCommercialToolReject = (data: Object) => put(`${CONSULT_API}/manager/consultCommercialTool/pending-approval-reject`, { data })

// 接单
export const consultCommercialToolReceive = (data: object) => post(`${CONSULT_API}/manager/consultCommercialTool/receiveOrder`, { data })

// 指派他人接单
export const consultCommercialToolAssignReceiver = (data: Object) => post(`${CONSULT_API}/manager/consultCommercialTool/assignReceiverOrder`, { data })

// 根据咨询单id查询商用工具咨询详情（审批回显）
export const consultCommercialToolAssignView = (id: number | string) => get(`${CONSULT_API}/manager/consultCommercialTool/viewForApproval/${id}`)

// 根据咨询单id查询商用工具咨询-管理端-详情
export const consultCommercialToolAssignCheck = (id: number | string) => get(`${CONSULT_API}/manager/consultCommercialTool/detail/${id}`)
//根据咨询单id查询商用工具咨询-管理端-详情(用于价格咨询点击查看)
export const consultCommercialToolAssignCheckFromPrice = (id: number | string) => get(`${CONSULT_API}/manager/consultCommercialTool/detailForPriceConsult/${id}`)
// 商用工具咨询单审批，通过时完成本次审批节点
export const consultCommercialToolApproval = (data: object) => put(`${CONSULT_API}/manager/consultCommercialTool/commercialToolApprovalCompleteTask`, { data })

// 录入商品回显接口
export const consultCommercialTooldetailForInStock = (data: number[]) => post(`${CONSULT_API}/manager/consultCommercialTool/batchDetailForInStock`, { data })

// 录入商品后调用更新入库状态
export const updateCommodityInstockStatus = (data: object) => post(`${CONSULT_API}/manager/consultCommercialTool/updateCommodityInstockStatus`, { data })

// 根据技术咨询条目ID分页查询答复核价列表
export const consultTechnologyReplyPricingPageByItemId = (data: object) => post(`${CONSULT_API}/client/consultTechnologyReplyPricing/listById`, { data })

// 导出
export const getconsultCommercialToolExport = (data: object) =>
	post(`${CONSULT_API}/manager/consultCommercialTool/export`, {
		data,
		timeout: 1000 * 60 * 30,
		responseType: 'arraybuffer'
	})

// 上传物料文件
export const uploadMaterialImportFileTool = (data: object) => post(`${CONSULT_API}/manager/consultCommercialToolReplyMaterialItem/import/uploadFile`, { data })

// 下载失败文件
export const downloadFailRecordTool = (params: object) => get(`${CONSULT_API}/manager/consultCommercialToolReplyMaterialItem/import/downloadFailRecord`, { params, responseType: 'blob' })

// 获取成功数据
export const getMaterialImportSuccessDataTool = (params: object) => get(`${CONSULT_API}/manager/consultCommercialToolReplyMaterialItem/import/getSuccessData`, { params })

export const getBannForWl = (data: object) => post(`${CONSULT_API}/external/bi/getBaanCommodityForWlPrice`, { data })