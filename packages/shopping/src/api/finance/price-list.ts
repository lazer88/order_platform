import { get, post, COMMODITY_API } from '@/api/request'

//  获取商品类目树（权限过滤）
export const getAuthorizationCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getAuthorizationCategoryTree`)

//  价格表详情页
export const getPriceDetails = (params: object) => get(`${COMMODITY_API}/commodityPrice/detail`, { params })

// 调整和查看价格单商品关系分页列表
export const getRelationList = (data: object) => post(`${COMMODITY_API}/commodityPriceRelation/pageList`, { data })

// 获取价格单应用范围
export const getPriceScope = (id: number) => get(`${COMMODITY_API}/commodityPriceApplicationScope/listApplicationScopes/${id}`)

// 获取调整单审批页详情
export const getPriceAdjustApprovalDetail = (id: number) => get(`${COMMODITY_API}/commodityPriceAdjustDetail/getPriceAdjustApprovalDetail/${id}`)

// 根据价格ID集合查询对应的价格类型
export const listPriceTypeByIdList = (data: object) => post(`${COMMODITY_API}/commodityPrice/listPriceTypeByIdList`, { data })

