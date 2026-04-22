import { get, post, put, CONSULT_API,  OPPTY_API, COMMODITY_API, del } from '@/api/request'

// 商用工具咨询单分页列表查询
// /gree-business-order-consult/admin-api/v1/client/consultCommercialTool/page
export const consultCommercialToolPage = (data: object) => post(`${CONSULT_API}/client/consultCommercialTool/page`, { data })

// 商用工具咨询-新建或保存后提交
// /gree-business-order-consult/admin-api/v1/client/consultCommercialTool/submit
export const consultCommercialToolSubmit = (data: object) => post(`${CONSULT_API}/client/consultCommercialTool/submit`, { data })

// 商用工具咨询-存草稿
// /gree-business-order-consult/admin-api/v1/client/consultCommercialTool/saveDraft
export const consultCommercialToolDraft = (data: object) => post (`${CONSULT_API}/client/consultCommercialTool/saveDraft`, { data })

// 获取编辑商用工具咨询单详情
// /gree-business-order-consult/admin-api/v1/client/consultCommercialTool/editConsultCommercialToolDetail/{consultCommercialToolId}
export const getEditConsultCommercialToolDetail = (id: number | string) => get(`${CONSULT_API}/client/consultCommercialTool/editConsultCommercialToolDetail/${id}`)

// 根据咨询单id查询商用工具咨询单详情
// /gree-business-order-consult/admin-api/v1/client/consultCommercialTool/viewConsultCommercialToolDetail/{consultCommercialToolId}
export const getViewConsultCommercialToolDetail = (id: number | string) => get(`${CONSULT_API}/client/consultCommercialTool/viewConsultCommercialToolDetail/${id}`)

// 查询商用工具咨询-答复记录列表
// /gree-business-order-consult/admin-api/v1/client/consultCommercialToolReplyRecord/list
export const consultCommercialToolReplyList = (data: object) => post(`${CONSULT_API}/client/consultCommercialToolReplyRecord/list`, { data })

// 删除咨询单草稿
export const consultCommercialToolDeleteById = (id: number | string) => del(`/gree-business-order-consult/consult-api/v1/client/consultCommercialTool/deleteById/${id}`)

// 商用工具-备品备件-自助咨询单物料模板文件下载
export const sparePartsMaterialTemplateUrl = () => get(`${CONSULT_API}/client/consultCommercialTool/sparePartsMaterialTemplateUrl`)

// 根据技术咨询条目ID分页查询答复核价列表
export const consultTechnologyReplyPricingPageByItemId = (data: object) => post(`${CONSULT_API}/client/consultTechnologyReplyPricing/listById`, { data })

// 导出物料清单
export const exportMaterialList = (data: object) => post(`${CONSULT_API}/client/consultCommercialTool/exportMaterialList`, { data, responseType: 'blob' })
