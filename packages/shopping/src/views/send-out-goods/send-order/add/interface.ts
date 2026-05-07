//  商品明细
interface ICommodityTableItem {
	id: number
	commodityId: number
	commodityCode: string
	orderInfoCode: string
	orderInfoId: number
	actualPrice: number
	commodityPrice: string
	actualPaymentPrice: number
	orderType: number
	commodityPriceType: number
	supplier: number
	originalPrice: number
	commodityModel: string
	commodityTotalQty: number
	requestedShipmentQty: number
	shippedQty?: string
	signedQty?: string
	notShippedQtySum: string
	deliveryInfoDetailCode: string
	deliveryInfoDetailId: number
	warehouseCode: string
	priceApplicationId?: number
	allocatedQty: number
	code: string
	paidPrice: number
	frozenPrice: number
	quotationPriceListId: number
	priceApplicationPriceListId?: number
	priceType: string //  存在价格申请单时,要展示的价格类型
	specifiedPriceId?: number
	priceRebateId?: number // 返利价id
	sceneType?: number //  场景类型
	specifiedPriceName: string
	isPriceApplication: boolean
	noPriceAvailable?: boolean
	opptyProjectId: number
	availableQty: number
	specifiedPriceType?: string
	nodeId: number
	nodeCode: string
	isShowPrice?: boolean
	commodityQty: string
	isOtherExternalWarehouseCommodity?: boolean
	externalWarehouseDeliveryId?: number //  外仓单id
	orderDeliveryInfoId?: number
	externalWarehouseDeliveryDetailCode: string
	orderDeliveryInfoCode: string
	externalWarehouseDeliveryCode: string
	isEstimatedPrice?: boolean
	commoditySpecifications: string
	displayName: string
	productionCodeId: number
	productionCode: string
	key?: string
	warehouseStockDTOList: { sellableStockQuantity: number; stockDisplayContent: string; warehouseCode: string }[] //  库存信息
	orderMonthPlanId?: number //  月计划订单
	isPriceTypeIsNone: boolean
	isDisplaySelectionPrice: boolean
	isShowPriceTypeOptions: boolean
	supplierOutletsId: number
	isCustomize: number //  是否定制,1定制；0非定制
	priceRelationId?: number
	customizeType: string
	purchasePrice?: string
	orderSource?: number
	wpOrderCode?: string
	purchaseCode?: string
	pickUpMerchantName?: string
	orderEquipmentDeliveryAddressDTO?: { provinceCode: string }
	contractId?: number
	productionScheduleCode?: string //排产编码
	opptyProjectInfoDTO?: {
		projectCode: string
		name: string
		participationMode: string
		projectType: string
		contractUnitName: string
		executiveSubjectName: string
		opptyProjectAddressDTOS: {
			provinceName: string
			cityName: string
			downtownName: string
			detailAdress: string
		}[]
	}
}

//  商品明细信息
interface ICommodityInfo {
	id?: number //  发货单id
	isOperate?: boolean //  是否可操作
	productLine: number //  产品线
	commodityData?: ICommodityTableItem[] //  商品数据（回填）
	customerName: string //  客户名称
	customerArchivesId: number //  客户档案id
	customerSource: number //  客户来源
	channelOutletsId: number //  渠道id
	partnerCode?: string //  业务伙伴代码
	customerId?: number
	contractInfoId?: number //  合同id
	deliveryInfoType?: number //  发货单类型1:发货单，2:外仓单,3:转移单
}

//  关联价格申请表数据
interface IPriceApply {
	open: boolean
	customerSource: number
	channelOutletsId: number
	customerArchivesId: number
	key?: number
	receiverCompanyId: number
	priceApplicationPriceListId: number
	opptyProjectId: number
	batchNum: number //  批量关联数量
	orderInfoLineIdList: number[] //  批量关联时
	commodityKeyList?: { commodityId: number; productionCodeId: number }[] //  批量关联时需要的商品key集合
	orderType: number
}

//  支付汇总
interface IMount {
	payableAmount: number | string //  支付总金额
	nums: number //  总件数
	rows: number //  总行数
	isLastPayNode: boolean | string //  是否展示下一个支付点提示语
}

//  订单明细数据
interface IOrderTableItem {
	actualPaymentAmount: number
	channelOutletsId: number
	code: string
	commodityTotalQty: number
	contractInfoId: number
	createdBy: string
	createdName: string
	createdTime: number
	customerArchivesId: number
	customerName: string
	customerSource: number
	hasPriceVisible: boolean
	id: number
	idList: number[]
	isLastPayNode: number
	noPriceAvailable: boolean
	nodeCode: number
	nodeId: number
	notIdStatusList: number[]
	nowPayableAmount: number
	opptyProjectId: number
	orderStatus: number
	orderSubstate: number
	orderType: number
	paidTimes: number
	payAmount: number
	payableAmount: number
	plannedDeliveryTime: number
	processInstanceId: number
	productLine: number
	statusActionList: number[]
	supplier: number
	taskId: number
	totalAmount: number
}

//  订单客户数据
interface IOrderCustomer {
	value: number | string //  渠道id或者客户档案id
	label: string //  客户名称
	productLineList: {
		//  产品线
		value: number | string
		label: string
	}[]
}
//   提交失败列表数据
interface IFailTableItem {
	orderInfoCode: string
	commodityModel: string
	tooltip: string
	commoditySpecifications: string
	displayName: string
	commodityCode: string
}

interface IPriceListModalState {
	open: boolean
	channelOutletsId: number
	commodityKeyList: { commodityId: number; productionCodeId: number }[]
	batchNum: number
	supplierOutletsId: number
	existIsCustomize: boolean
	orderType: number
}

//  指定价格表数据
interface IPriceListData {
	name: string
	priceId: number
	priceCommodityVOList: {
		commodityId: number
		price: string
		productionCodeId: number
		priceTmp: number
		relationId?: number
	}[]
}

//  获取配送类型传参
interface IGetDeliveryTypeParams {
	customerArchivesId?: number
	orderInfoId?: number
	supplier?: number
}

interface IInEffectRebateItem {
	availableRebateNum: number
	id: number
	name: string
	numConfig: number
	price: number | string
	relationId: number
	type: number
}

interface IInEffectRebatePageItem {
	id: number
	name: string
	priceCommodityVOList: {
		numConfig: number
		price: number | string
		priceTmp: number | string
		relationId: number
		commodityId: number
		productionCodeId: number
		availableRebateNum: number
	}[]
	type: number
}

interface ICheckOrderInfoLineForWpResItem {
	commodityModel: string
	failReason: string
	orderInfoCode: string
}

export type {
	ICommodityTableItem,
	ICommodityInfo,
	IPriceApply,
	IMount,
	IOrderTableItem,
	IOrderCustomer,
	IFailTableItem,
	IPriceListModalState,
	IPriceListData,
	IGetDeliveryTypeParams,
	IInEffectRebateItem,
	IInEffectRebatePageItem,
	ICheckOrderInfoLineForWpResItem
}
