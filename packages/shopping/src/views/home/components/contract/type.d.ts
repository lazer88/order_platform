export interface GoodsNum {
	standard: number
	nonstandard: number
	secondOrder: number
	specializedTool: number
	auxiliaryMaterials: number
}
export interface CommodityList {
	priceApplicationNature: number //性质 1-正式 2-预估
	commodityId: number|string // 商品id
	commodityTotalQty: number // 商品总数
	deliveryPeriod: number // 供货期
	isCustomize: boolean // 是否定制
	productLine: number // 产品线
	quotationId: number // 报价单id
	quotationPriceListId: number // 报价单价格清单id
	priceApplicationId: number // 价格申请单id
	priceApplicationPriceType: string // 价格申请单的价格类型
	commodityPrice: string | null
	actualPaymentPrice: string | null
}
export interface GoodsList {
	businessClassification?: number
	quotationBomId?: number
	priceApplicationPriceType?: string
	displayName: any
	productionCode: any
	productionCodeId: any
	commoditySpecifications: any
	nature: number
	approvedQuantity: number // 数量
	attribute: number // 属性（是否标品），数据字典dict_code为commodity_attribute的枚举值
	canOrderNum: number // 可下单数量
	commodityCode: string // 商品编码
	commodityId: number|string //商品ID
	commodityModel: string //商品型号
	deliveryPeriod: number //供货期
	isCustom: number // 是否定制，0-否，1-是
	price: string | null // 价格，null表示暂无价格，空字符表示无价格权限
	priceApplicationId: number // 价格申请id
	priceType: string // 价格类型
	productLineValue: number // 产品线value，数据字典dict_code为commodity_product_line_value的枚举值
	quotationId: number // 报价单ID
	quotationPriceListId: number //价格清单id
	actualPaymentPrice: string | null // 实付价格
	commodityTotalQty: number // 商品总数
	quotationPriceCode?: string  // 报价单
	quotationVersion?: string  // 报价单版本号
}
export interface FailGoods {
	canOrderNum: number
	quotationId: number
	quotationPriceListId: number
	quotationVersion: number
}