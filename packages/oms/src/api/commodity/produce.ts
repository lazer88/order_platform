import { get, post, del, put, COMMODITY_API, ADMIN_API } from '@/api/request'
import { IBatchEditProduceParams } from '@/interface/produce'

// 获取格力商品管理列表
export const updateCommodity = (data: object) => put(`${COMMODITY_API}/commodityProductionInfo/edit`, { data })

export const getCommodityPage = (data: object) => post(`${COMMODITY_API}/commodityProductionInfo/page`, { data })

export const getCommodityDetail = (id: React.Key) => get(`${COMMODITY_API}/commodityProductionInfo/view/${id}`)

// 批量编辑生产信息
export const batchEditProduce = (data: IBatchEditProduceParams) =>
	put(`${COMMODITY_API}/commodityProductionInfo/batchEdit`, {
		data
	})
