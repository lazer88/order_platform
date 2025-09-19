import { get, post, put, del, COMMODITY_API} from '@/api/request'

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

// 添加 下载模板
export const getChannelAddTemplate = () => get(`${COMMODITY_API}/commodityMonthPlanModelChannel/getChannelAddTemplate`)
// 文件导入
export const channelAddImportFile = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/channelAddImportFile`, { data })
// 导入失败数据
export const channelAddDownloadFailRecord = (params: object) => get(`${COMMODITY_API}/commodityMonthPlanModelChannel/channelAddDownloadFailRecord`, { params, responseType: 'blob' })
// 导入成功数据
export const channelAddExecuteImport = (params: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/channelAddExecuteImport`, { params })

// 移出 下载模板
export const getChannelMoveOutTemplate = () => get(`${COMMODITY_API}/commodityMonthPlanModelChannel/getChannelMoveOutTemplate`)
// 文件导入
export const channelMoveOutImportFile = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/channelMoveOutImportFile`, { data })
// 导入失败数据
export const channelMoveOutDownloadFailRecord = (params: object) => get(`${COMMODITY_API}/commodityMonthPlanModelChannel/channelMoveOutDownloadFailRecord`, { params, responseType: 'blob' })
// 导入成功数据
export const channelMoveOutExecuteImport = (params: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/channelMoveOutExecuteImport`, { params })

// 渠道 导出
export const exportMonthPlanModelChannel = (data: object) => post(`${COMMODITY_API}/commodityMonthPlanModelChannel/export`, { data, responseType: 'blob' })

// 渠道 批量移出
export const batchMoveOut = (data: object) => put(`${COMMODITY_API}/commodityMonthPlanModelChannel/batchMoveOut`, { data })
