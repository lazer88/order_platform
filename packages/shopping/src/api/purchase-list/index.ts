import { get, post, del, COMMODITY_API, put } from '@/api/request'
import {
	IAddPurchaseGoodsToGroupParams,
	ICommodityCheckListItem,
	ICommodityGroupItem,
	ICommoditySpecItem,
	IPurchaseGoodsRes,
	IPurchaseGroupFailRes,
	IPurchaseGroupsGroupParams,
	IPurchaseGroupsRemoveParams,
	IUpdatePurchaseGoodsPriceParams
} from '@/interface/purchase-list'

// 常购清单-列表
export const getPurchaseGoodsList = (saleType?: string) =>
	post<IPurchaseGoodsRes>(`${COMMODITY_API}/regularPurchase/list`, {
		data: {
			saleType
		}
	})

// 常购清单-新增分组
export const addPurchaseGroup = (data: { name: string; saleType: string }) =>
	post<IPurchaseGroupFailRes>(`${COMMODITY_API}/regularPurchase/group/add`, {
		data
	})

// 常购清单-重命名分组
export const renamePurchaseGroup = (data: { groupId?: string; name: string; saleType: string }) =>
	put(`${COMMODITY_API}/regularPurchase/group/rename`, {
		data
	})

// 常购清单-删除分组
export const delPurchaseGroup = (data: { groupId?: string; saleType: string }) =>
	del(`${COMMODITY_API}/regularPurchase/group/delete`, {
		data
	})

// 常购清单-移出商品
export const removePurchaseGoods = (data: IPurchaseGroupsRemoveParams) =>
	post<IPurchaseGroupFailRes>(`${COMMODITY_API}/regularPurchase/group/removeCommodity`, {
		data
	})

// 常购清单-更改分组
export const regroupPurchaseGoods = (data: IPurchaseGroupsGroupParams) =>
	post<IPurchaseGroupFailRes>(`${COMMODITY_API}/regularPurchase/commodity/regroup`, {
		data
	})

// 常购清单-分组下拉列表
export const getPurchaseGroupList = (saleType: string) =>
	get<{ id: string; name: string }[]>(`${COMMODITY_API}/regularPurchase/group/list/${saleType}`)

// 常购清单-分组添加商品
export const addPurchaseToGroup = (data: IAddPurchaseGoodsToGroupParams) =>
	post<IPurchaseGroupFailRes>(`${COMMODITY_API}/regularPurchase/group/addCommodity`, {
		data
	})

// 常购清单-清除不可下单商品
export const clearPurchaseGoods = (data: { groupId?: string; saleType?: string }) =>
	post<IPurchaseGroupFailRes>(`${COMMODITY_API}/regularPurchase/group/clearCommodity`, {
		data
	})

// 常购清单-更新商品价格
export const updatePurchaseGoodsPrice = (data: Omit<IUpdatePurchaseGoodsPriceParams, 'num'>) =>
	put(`${COMMODITY_API}/regularPurchase/commodity/updatePrice`, {
		data
	})

// 常购清单-更新商品数量
export const updatePurchaseGoodsNum = (data: IUpdatePurchaseGoodsPriceParams) =>
	put(`${COMMODITY_API}/regularPurchase/commodity/updateNum`, {
		data
	})

// 常购清单-商城数据搜索
export const commoditySearchPageList = (params: any) =>
	get(`${COMMODITY_API}/mallCommoditySearch/search`, {
		params
	})

// 常购清单-结算校验
export const purchaseSettleCheck = (data: { saleType: string; commodityList: ICommodityCheckListItem[] }) =>
	post<IPurchaseGroupFailRes>(`${COMMODITY_API}/regularPurchase/settleCheck`, {
		data
	})

// 查询商品常购清单分组
export const getCommodityGroup = (params: { saleType?: string; commodityId?: number; productionCodeId?: number }) =>
	get<ICommodityGroupItem[]>(`${COMMODITY_API}/regularPurchase/listCommodityGroups`, {
		params
	})

// 新增分组并加入商品
export const addCommodityToRegularGroup = (data: { saleType?: string; commodityId?: number; num: number }) =>
	post(`${COMMODITY_API}/regularPurchase/addGroupAndCommodity`, {
		data
	})

// 商品生效中指定价
export const getPurchaseSpecifiedPricesList = (data: number[]) =>
	post(`${COMMODITY_API}/regularPurchase/specifiedPrices`, { data })

// 商品生效中指定价
export const getPurchaseSpecifiedPricesListV2 = (data: any[]) =>
	post(`${COMMODITY_API}/common/specifiedPrice`, { data })

// 商品生效中基准价
export const getInEffectStandardPrice = (data: any[]) =>
	post(`${COMMODITY_API}/common/getInEffectStandardPrice`, { data })

// 获取商品规格
export const getCommoditySpec = (commodityId: string | number) =>
	get<ICommoditySpecItem[]>(`${COMMODITY_API}/common/getCommoditySpecification/${commodityId}`)

// 更新商品规格
export const updatePurchaseCommoditySpec = (data: any) =>
	put(`${COMMODITY_API}/regularPurchase/commodity/updateSpecification`, {
		data
	})

// 浏览采购-移出商品
export const removePurchaseGoodsForBtn = (data: any) =>
	post<IPurchaseGroupFailRes>(`${COMMODITY_API}/regularPurchase/group/groupRemoveCommodityOther`, {
		data
	})

// 获取商品生效的返利价
export const getPurchaseRefundPricesList = (data: any[]) => post(`${COMMODITY_API}/common/rebatePrice`, { data })
