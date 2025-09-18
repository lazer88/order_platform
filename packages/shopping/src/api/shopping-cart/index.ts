import { get, post, del, COMMODITY_API, put } from '@/api/request'

// 非购物车列表-加购
export const addCartBesidesCart = (data: object) => post(`${COMMODITY_API}/shoppingCart/add`, { data })

// 非购物车列表-批量加购
export const addCartMultiBesidesCart = (data: object) => post(`${COMMODITY_API}/shoppingCart/batchAdd`, { data })

// 返利专区批量下单
export const rebateMultiOrder = (data: object) => post(`${COMMODITY_API}/rebateZone/orderCheck`, { data })

// 购物车列表-商品结算校验
export const submitCheck = (data: object) => post(`${COMMODITY_API}/shoppingCart/commoditySettlementCheck`, { data })

// 购物车列表-删除
export const deleteItemFromCart = (data: object) => del(`${COMMODITY_API}/shoppingCart/deleted`, { data })

// 查看购物车列表
export const getCartDetail = (params: object) =>
	get(`${COMMODITY_API}/shoppingCart/getUserShoppingCartCommodity`, { params })

// 更改购物车商品数量
export const changeNum = (data: object) => put(`${COMMODITY_API}/shoppingCart/updateNum`, { data })

export const getCateNum = () => get(`${COMMODITY_API}/shoppingCart/getUserShoppingCartNumber`)

export const editCustom = (data: object) => put(`${COMMODITY_API}/shoppingCart/customUpdate`, { data })

export const getCustomDetail = (params: object) =>
	get(`${COMMODITY_API}/commodityShoppingCartCustom/detail`, { params })

export const getCustomList = (data: object) => post(`${COMMODITY_API}/commodityShoppingCartCustom/list`, { data })

export const getSpecifiedPricesList = (data: number[]) =>
	post(`${COMMODITY_API}/shoppingCart/specifiedPrices`, { data })
// 商品生效中基准价
export const getStandardPrice = (data: { commodityId: number }) =>
	get(`${COMMODITY_API}/shoppingCart/standardPrice/${data.commodityId}`, { data })
// 商品生效中指定价
export const getSpecifiedPrice = (data: { commodityId: number }) =>
	get(`${COMMODITY_API}/shoppingCart/specifiedPrice/${data.commodityId}`, { data })
// 更新价格
export const updatePrice = (data: {
	commodityId: number
	commodityKey: string
	commodityPriceId?: number
	commodityPriceType: number
}) => put(`${COMMODITY_API}/shoppingCart/updatePrice`, { data })

// 更新商品规格
export const updateShoppingCarCommoditySpec = (data: any) =>
	put(`${COMMODITY_API}/shoppingCart/commodity/updateSpecification`, {
		data
	})

// 商品生效中指定价
export const getSpecifiedPriceV2 = (data: { commodityId: number; productionCodeId?: number }) =>
	post(`${COMMODITY_API}/common/singleCommoditySpecifiedPrices`, { data })

// 商品生效中基准价
export const getStandardPriceV2 = (data: { commodityId: number; productionCodeId?: number }) =>
	post(`${COMMODITY_API}/common/getInEffectStandardPrice`, { data })

// 商品生效中返利价(单个商品)
export const getRebatePrice = (data: { commodityId: number; productionCodeId?: number }) =>
	post(`${COMMODITY_API}/common/singleCommodityRebatePrices`, { data })
