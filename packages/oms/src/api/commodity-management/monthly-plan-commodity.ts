import { get, post, put,del, ORDER_API ,COMMODITY_API} from '@/api/request'

// 月计划机型 列表
export const pageList = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/pageList`, { data })

// 新增
export const comMonthlyCreate = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/create`, { data })

// 已添加到列表的商品集合
export const addedChannelList = () => get(`${COMMODITY_API}/commodityMonthPlanModelChannel/addedCommodityIdList`)

export const addedProductionList = () => get(`${COMMODITY_API}/commodityMonthPlanModelProduction/addedCommodityIdList`)

// 添加
export const comMonthlyAdd = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/add`, { data })

// 移出
export const comMonthlyMoveOut = (data: object) => put(`${COMMODITY_API}/commodityMonthPlanModelChannel/moveOut`, { data })

// 删除
export const comMonthlyDeleted = (data: object) => del(`${COMMODITY_API}/commodityMonthPlanModelChannel/deleted`, { data })

// 查询详情
export const comMonthlyDeltail = (params: object) => get(`${COMMODITY_API}/commodityMonthPlanModelChannel/detail`, { params })

