
import { get, post, del, put, COMMODITY_API, ADMIN_API } from '@/api/request'

// 获取非标点列表
export const getNonStandardPage = (data: object) => post(`${COMMODITY_API}/commodityNonstandardPoint/page`, { data })

// 创建非标点
export const createNonStandard = (data: object) => post(`${COMMODITY_API}/commodityNonstandardPoint/create`, { data })

// 编辑非标点
export const editNonStandard = (data: object) => put(`${COMMODITY_API}/commodityNonstandardPoint/edit`, { data })

// 查看非标点详情
export const getNonStandardDetail = (id: number) => get(`${COMMODITY_API}/commodityNonstandardPoint/detail/${id}`)
// 编辑非标点 详情
export const getNonStandardDetailForEdit = (id: number) => get(`${COMMODITY_API}/commodityNonstandardPoint/detail/edit/${id}`)
// 调整非标点 详情
export const getNonStandardDetailForAdjust = (id: number) => get(`${COMMODITY_API}/commodityNonstandardPoint/detail/adjust/${id}`)

// 启用非标点
export const handleEnable = (id: number) => put(`${COMMODITY_API}/commodityNonstandardPoint/enable/${id}`)

// 提交非标点
export const handleSubmit = (id: React.Key) => put(`${COMMODITY_API}/commodityNonstandardPoint/submit/${id}`)

// 禁用非标点
export const handleDisable = (id: number) => put(`${COMMODITY_API}/commodityNonstandardPoint/disable/${id}`)

// 获取商品类目树-非标点创建编辑专用
export const getNonStandardCategoryTree = (params?: object) => get(`${COMMODITY_API}/commodityCategory/getCategoryTreeOfNonstandardPoint`, { params })

// 删除非标点
export const deleteNonStandard = (id: number) => del(`${COMMODITY_API}/commodityNonstandardPoint/deleted/${id}`)

export const getNonStandardList = (data: object) => post(`${COMMODITY_API}/commodityNonstandardPointItem/getItemList`, { data })

export const addJustify = (data: object) => post(`${ COMMODITY_API }/commodityNonstandardPointAdjust/addAdjust`, { data })