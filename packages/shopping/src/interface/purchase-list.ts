import { COMMODITY_SPEC_DISPLAY_TYPE, PURCHASE_FAIL_TYPE } from '@/views/purchase-list/config'

export interface IPurchaseListItem {
	attribute: number
	code: string
	commodityId: number
	commodityKey: string
	deliveryPeriod: string
	isMonthPlanModel: boolean
	isPriceAvailable: boolean
	isPriceVisible: boolean
	mainPicture: string
	model: string
	num: number
	onSale: boolean
	operateTime: number
	price: string
	priceId: number
	priceName: string
	priceType: number
	productLine: number
	title: string
	unit: string
	parentGroupName?: string
	hasStandardPrice: boolean
	hasSpecifiedPrice: boolean
	hasRebatePrice: boolean
	index?: number
	commodityList?: any[]
	stockDisplay: string
	commoditySpecificationDisplayType: COMMODITY_SPEC_DISPLAY_TYPE
	productionCode?: string
	productionCodeId?: number
	displayName?: string
    priceRelationId?: number // 返利价明细id
	propertyList?: {
		name: string
		value: string
	}[]
}

interface IPurchaseGroupListItem {
	commodityList: IPurchaseListItem[]
	id: string
	name: string
}

export interface IPurchaseGoodsRes {
	groupList: Array<IPurchaseGroupListItem>
	saleType: number
}

export interface IPurchaseGoodsTableData extends IPurchaseListItem {
	children?: IPurchaseListItem[]
	groupName?: string
	groupId?: string
	empty?: boolean
	selectRowKeyId: string
}

export interface IFailCommodityListItem {
	code: string
	commodityId: number
	commodityKey: number
	groupId: string
	groupName: string
	model: string
	reason: string
}

export interface IPurchaseGroupFailRes {
	failCommodityList: IFailCommodityListItem[]
	failType: PURCHASE_FAIL_TYPE
	resultFlag: boolean
}

export interface IPurchaseGroupsRemoveParams {
	commodityList: ICommodityListItem[]
	saleType: string
}

export interface ICommodityListItem {
	commodityKey: string
	groupId: string
}

// 更改分组
export interface IPurchaseGroupsGroupParams {
	commodityList: ICommodityListItem[]
	saleType: string
	targetGroupId: string
}

export interface IPurchaseGoodsListItemParams {
	code?: string
	commodityId?: number
	model?: string
	num?: number
	priceId?: number
	priceType?: number
	productionCode?: string
	productionCodeId?: number
}

export interface IAddPurchaseGoodsToGroupParams {
	commodityList: IPurchaseGoodsListItemParams[]
	groupId?: string
	saleType?: string
}

export interface IUpdatePurchaseGoodsPriceParams {
	commodityKey: string
	groupId?: string
	num?: number
	priceId?: number
	priceType?: number
	saleType: string
}

export interface ICommodityPageListItem {
	attribute: number
	categoryId: number
	categoryName: string
	channelOutletsId: number
	commodityCode: string
	commodityId: number
	commodityMajorPicture: string
	commodityModel: string
	commodityName: string
	deliveryPeriod: number
	isCustomizable: boolean
	isMonthPlanModel: boolean
	isPriceVisible: boolean
	price: string
	productLineValue: number
	unit: string
}

export interface ICommodityGroupItem {
	id: string
	isCommodityAdded: boolean
	name: string
}

export interface ICommodityCheckListItem {
	code: string
	commodityKey: string
	groupId: string
	model: string
	title: string
	orderQuantity: number
}

// 规格
export interface IGoodsSpecificationListItem {
	displayName?: string
	isAddedGroup?: boolean
    price?: string
    priceId?: number
    productionCode: string
    priceRelationId?: number
	productionCodeId: number
	propertyList?: {
		propertyName: string
		propertyValue: string
	}[]
}

interface CommodityPropertyPairList$1 {
	name: string
	value: string
}

export interface ICommoditySpecItem {
	commodityId: number
	commodityPropertyPairList: Array<CommodityPropertyPairList$1>
	displayName: string
	productionCode: string
    productionCodeId: number
    priceRelationId: number
	standardPrice: number
}

export enum BUSINESS_CLASSIFICATION {
	/** 默认 */
	DEFAULT = 1,
	/** 二级分类 */
	SECOND = 2
}

export enum SALE_TYPE {
	STANDARD = 1,
	CUSTOM = 2,
	SECOND = 3
}
