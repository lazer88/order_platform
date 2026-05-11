import { get, post, del, put, COMMODITY_API, ADMIN_API } from '@/api/request'
import {
	ICommodityDimension,
	ICommodityManualDetail,
	ICommodityManualEntryApprovalDetail,
	ICreateCommodityManualParams
} from '@/interface/commodity'

// 获取格力商品管理列表
export const getCommodityPage = (data: object) => post(`${COMMODITY_API}/commodity/pageForGree`, { data })

// 获取非格力商品管理列表
export const getNotGreeCommodityPage = (data: object) => post(`${COMMODITY_API}/commodity/pageForNonGree`, { data })

// 批量操作商品
export const handleOperate = (data: object) => put(`${COMMODITY_API}/commodity/operateCommodity`, { data })

// 获取中台商品类目
export const getMiddlePlatformCategoryTree = () =>
	get(`${COMMODITY_API}/middlePlatformCommodityCategory/getCategoryTree`)

// 获取商品类目
export const getCategoryTree = () => get(`${COMMODITY_API}/commodityCategory/getAuthorizationCategoryTree`)

// 获取中台商品列表
export const getMiddlePlatformCommodityPage = (data: object) =>
	post(`${COMMODITY_API}/middlePlatformCommodity/page`, { data })

// 更新中台商品
export const updateCommodityGree = (data: object) => put(`${COMMODITY_API}/commodity/updateMPCommodities`, { data })
// 更新中台商品
export const updateCommodity = () => put(`${COMMODITY_API}/commodity/updateUpstreamCommodities`)

// 获取商品基础信息
export const getCommodityBrief = (id: number) => get(`${COMMODITY_API}/commodity/viewCommodityBasicInfo//${id}`)

// 商品图片tab
export const getCommodityPictureInfo = (id: number) =>
	get(`${COMMODITY_API}/commodityPicture/viewCommodityPictureInfo/${id}`)

export const getCommoditySize = (id: number) =>
	get(`${COMMODITY_API}/commodityAttribute/viewCommoditySizePackageInfo/${id}`)

export const getCommodityProduceInfo = (id: number) =>
	get(`${COMMODITY_API}/commodityProductionInfo/viewCommodityProductionInfo/${id}`)

export const getCommodityMachineInfo = (id: number) =>
	get(`${COMMODITY_API}/commodityAttribute/viewCommodityMatchingInfo/${id}`)

export const getCommodityTechInfo = (id: number) =>
	get(`${COMMODITY_API}/commodityAttribute/viewCommodityTechnicalParamInfo/${id}`)

export const getCommodityAfterSaleInfo = (id: number) =>
	get(`${COMMODITY_API}/commodityAttribute/viewCommodityAfterSalesInfo/${id}`)

// 获取商品详情
export const getCommodityDetail = (id: number) => get(`${COMMODITY_API}/commodity/view/${id}`)

// 产品选择列表 通用-分页查询
export const getPageCommoditiesForUniversal = (data: object) =>
	post(`${COMMODITY_API}/commodity/pageCommoditiesForUniversal`, { data })

export const handleSetting = (data: object) => put(`${COMMODITY_API}/commodity/setting`, { data })

// 商品属性设置
export const setCommodityAttribute = (data: {
	commodityId: number
	conditionList: { displayName: string; id: number; propertyItemIdList: number[] }[]
}) => put(`${COMMODITY_API}/commodityAttributeConfig/setting`, { data })

// 根据商品id获取已选属性分页
export const getCommodityPropertyPage = (data: {
	commodityId: number
	nameAllLike: string
	page: number
	size: number
}) => post(`${COMMODITY_API}/commodityProperty/getCommodityPropertyPage`, { data })
// 根据商品id获取已选属性
export const getPropertyListByCommodityId = (data: { commodityId: number }) =>
	get(`${COMMODITY_API}/commodityAttributeConfig/getPropertyListByCommodityId/${data.commodityId}`, { data })
// 查看商品属性
export const getAttributes = (data: { id: number }) =>
	get(`${COMMODITY_API}/commodityAttributeConfig/view/${data.id}`, { data })
// 批量操作
export const putBatchOperation = (data: { idList: number[]; operationType: number }) =>
	put(`${COMMODITY_API}/commodity/batchOperation`, { data })

// 商品手工录入-新增
export const createCommodityManual = (data: ICreateCommodityManualParams) =>
	post(`${COMMODITY_API}/commodityManualEntry/create`, { data })

// 商品手工录入-详情
export const getCommodityManualDetail = (manualEntryId: number) =>
	get<ICommodityManualDetail>(`${COMMODITY_API}/commodityManualEntry/getManualEntryDetail/${manualEntryId}`)

// 商品手工录入-新增
export const editCommodityManual = (data: ICreateCommodityManualParams) =>
	put(`${COMMODITY_API}/commodityManualEntry/edit`, { data })

// 获取录入商品审批页详情
export const getCommodityManualApprovalDetail = (manualEntryId: string | number) =>
	get<ICommodityManualEntryApprovalDetail>(
		`${COMMODITY_API}/commodityManualEntry/getCommodityApprovalDetail/${manualEntryId}`
	)

// 获取录入商品审批页详情
export const getCommodityManualApprovalCenterDetail = (manualEntryId: string | number) =>
    get<ICommodityManualEntryApprovalDetail>(
        `${COMMODITY_API}/commodityManualEntry/getCommodityApprovalDetail/approvalCenter/${manualEntryId}`
    )

// 获取商品维度信息
export const getCommodityApplicationDimension = (id: number) =>
	get<ICommodityDimension>(`${COMMODITY_API}/commodityApplicationDimension/view/${id}`)

// 商品应用维度-设置
export const setCommodityApplicationDimension = (data: number) =>
	post<number | null>(`${COMMODITY_API}/commodityApplicationDimension/setup`, {
		data
	})

// 批量设置商品应用维度
export const batchDimension = (data: { commodityIdList: React.Key[], applicationDimension: number}) => put(`${COMMODITY_API}/commodity/batchSettingApplicationDimension`, {data})

// 批量设置标品非标品
export const batchAttribute = (data: { attribute: number, commodityIdList: React.Key[] }) => put(`${COMMODITY_API}/commodity/batchSettingAttribute`, {data})