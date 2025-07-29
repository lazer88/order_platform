import { get, post, put, ADMIN_API, COMMODITY_API, AUTHTOOL_API } from '@/api/request'


// 上下架分页查询
export const commodityShelfPage = (data: object) => post(`${COMMODITY_API}/commodityShelf/page`, { data })

// 商品删除 {id商品上下架ID}/{commodityId商品ID}
export const deleted = (data: { id: number, commodityId: number }) => put(`${COMMODITY_API}/commodityShelf/deleted/${data.id}/${data.commodityId}`)

//商品下架
export const disable = (data: object) => put(`${COMMODITY_API}/commodityShelf/disable`, { data })

//商品上架
export const enable = (data: { id: number, commodityId: number }) => put(`${COMMODITY_API}/commodityShelf/enable/${data.id}/${data.commodityId}`)

// 商品查看
export const detail = (data: { id: number, commodityId: number }) => get(`${COMMODITY_API}/commodityShelf/detail/${data.id}/${data.commodityId}`)

// 商品编辑
export const update = (data: object) => post(`${COMMODITY_API}/commodityShelf/update`, { data })

// 商品列表-分页查询授权商品
export const pageAuthorizationCommodity = (data: object) => post(`${COMMODITY_API}/commodity/pageAuthorizationCommodity`, { data })

// 商品列表-分页查询授权商品
export const commodityShelf = (data: object) => post(`${COMMODITY_API}/commodityShelf/shelf/added/ids`, { data })

// 商品列表-获取商品类目树（权限过滤）
export const getAuthorizationCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getAuthorizationCategoryTree`)

// 获取不存在商品列表
export const listFailCommodity = (data: Array<number>) => post(`${COMMODITY_API}/commodity/listFailCommodityForQuotation`, { data })

//上下架新增
export const create = (data: object) => post(`${COMMODITY_API}/commodityShelf/create`, { data })

// 查看商品详情
export const commodityDetail = (id: number) => get(`${COMMODITY_API}/commodity/detail/${id}`)

// 根据配置id获取属性集合
export const getPropertyByConfigId = (id: number) => get(`${COMMODITY_API}/commodityAttributeConfig/getCommodityAttributeByConfigId/${id}`)

// 根据商品id获取商品属性配置集合-可选集合
export const getCommodityAttributeByCommodityId = (id: number) => get(`${COMMODITY_API}/commodityAttributeConfig/getCommodityAttributeByCommodityId/${id}`)

// 上下架管理 设置库存
export const postSingleStock = (data: object) => post(`${COMMODITY_API}/commodityShelf/singletonStockConfig`, { data })

// 批量上架
export const multiEnable = (data: any) => put(`${COMMODITY_API}/commodityShelf/batchEnable`, { data })

//批量下架
export const multiDisable = (data: any) => put(`${COMMODITY_API}/commodityShelf/batchDisable`, { data })

//批量编辑
export const multiUpdateBaseInfo = (data: object) => post(`${COMMODITY_API}/commodityShelf/batchUpdateBasicInfo`, { data })

//批量编辑
export const multiUpdatePic = (data: object) => post(`${COMMODITY_API}/commodityShelf/batchUpdateCommodityPicture`, { data })

//批量编辑
export const multiUpdateAll = (data: object) => post(`${COMMODITY_API}/commodityShelf/batchUpdate`, { data })

// 查看库存数据
export const getStock = (id: number) => get(`${COMMODITY_API}/commodityShelf/stockDetailOrEdit/${id}`)


// 上下架管理 设置库存
export const postMultiStock = (data: object) => post(`${COMMODITY_API}/commodityShelf/batchStockConfig`, { data })

export const getProductionStateOptions = () => get(`${COMMODITY_API}/middlePlatformCommodityBatchMapping/productionStateOptions`)

export const getOperationRecords = (params: any) => get(`${AUTHTOOL_API}/operationLog/pageForCommodityShelf`, { params })

export const exportGroundingCommodity = (data: object) => post(`${COMMODITY_API}/commodityShelf/export`, { data, responseType: 'blob' })