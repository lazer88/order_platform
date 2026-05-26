import FormRender, { FormInstance } from '@/components/form-render'
import { OptionType } from '@/store/features/counter'
import { TFile } from './components/new-inline-upload'
import { TProject } from './components/select-oppty'
import { Dayjs } from '@shared/deps/dayjs'
export type TProduct = {
	businessClassification?: number
	quotationBomId?: number
	goodsListKey?: number
	saleOrderLineCode: number | undefined
	saleOrderCode: number | undefined
	wpOrderLineCode: number | undefined
	wpOrderCode: number | undefined
	quotationPriceId?: number
	quotationId?: number
	quotationPriceListVersion?: string
	quotationVersion?: string
	externalResidualPressure?: number
	externalResidualPressureMax: number
	externalResidualPressureMin: number
	selectObj: any
	selectPriceTypeKey?: number
	notesPrompt?: string
	notesRequired?: boolean
	opptyInfoId: any
	consultType: number | undefined
	specialInquiryNumber?: string
	displayName?: string
	estimatedPrice?: string
	isDeliveryOnOrder?: boolean
	index: number
	canPay?: boolean
	haveDelivery?: boolean
	priceApplicationPriceType: string
	quotationPriceListId?: number
	orderQty?: number
	canOrderNum?: number
	showZero?: boolean
	id?: number
	isEditCommodity?: boolean
	customizedFileList?: any[]
	userCustomization?: boolean
	userCustomizationContent?: string
	customizedItemList: any[]
	oppty?: any
	customized?: {
		id?: number
		isUserCustomization?: boolean
		orderInfoLineId?: number
		userCustomizationContent?: string
	} | null
	actualPaymentPrice?: number | string | null
	commodityCode?: string
	commodityId?: number
	commodityKey: string
	commodityModel: string
	commodityPrice?: any
	commodityPriceType: number | null
	commodityPriceName?: string
	specifiedPriceType?: string
	commodityTotalQty: any
	deliveryPeriod?: number | null
	productLine: number
	actualPrice: number
	isCustomize: boolean
	commodityAttribute: number
	attribute?: number
	errorTxt2?: string // 商品数量处显示的错误
	errorTxt3?: string // 商品规格处显示的错误
	errorTxt?: string //商品型号处显示的错误
	reason?: string
	originalPrice?: number //原始价格
	originalQty?: number //原始可用数量
	priceApplicationPriceListId?: number //价格申请-价格清单ID
	priceCode?: number //	价格编号
	approvedUnitPrice?: number //	批复单价
	availableQuantity?: number //availableQuantity
	priceApplicationId?: number //价格申请单ID
	sceneType?: number // 场景类型
	priceApplicationSceneType?: number // 修改时候返回的场景类型
	code?: number // 价格单号
	priceApplicationCode?: string // 修改时候返回的 价格申请单单号
	priceApplicationNature?: string
	selectionReport?: TFile[] // 选型报告/参数表文件
	drawingFile?: TFile[] // 图纸文件
	commoditySpecifications?: string //商品规格
	productionCode?: string //商品用编码
	productionCodeId?: number //商品用编码id
	fileList?: TFile[] // 接口返回的附件数组，用于回填
	consultOrderDeliveryId?: number // 接口返回的附件数组，用于回填
	specifiedPriceId?: number
	priceListId?: number
	priceApplicationPriceCode?: string
	rebatePriceId?: number
	priceRelationId?: number
	availableRebateNum?: number
	numConfig?: number
}
export type TState = {
	state: TOrderState
}
export type TOrderState = {
	reOrder?: boolean
	supplierOutletsId: number
	channelOutletsId: any
	opptyInfo: any
	isEdit?: boolean
	isDraft?: boolean
	id?: number
	key: string
	orderType: number
	placeOrderType: number // 2=>合同下单
	supplier: number //供货方id
	supplierName: string // 供货方
	consigneeName?: string //提货方
	consignee?: number //提货方Id
	contractId?: number
	contractName?: string //合同名称
	customerArchivesId?: string // 客户档案id
	customerName?: string //客户名称
	orderSource?: number // 订单来源 1-商用订单 2-网批订单
}
export type productColumns = {
	commodityList?: TProduct[]
	linkInfo: TLinkInfo
	productLine: number
	oppty?: any
	isConsultOrder?: boolean
	send_type?: number | string
	send_way?: number | string
	warehouseCode?: number | string
	plannedDeliveryTime?: Dayjs
	directFile?: any
	pickupTime?: Dayjs | string | null
	warehouseCode2?: string
	selfPickupFile?: TFile[]
	contractOrTechnologyFile?: TFile[]
	delivery?: any
	opptyInfo?: any
	projectCode?: number
	projectIsBid?: boolean
	bidFile?: TFile[]
	nonStandardFile?: TFile[]
	address?: string
	testReport?: string
	reportContentSpecialRequest?: TFile[]
	drawingFile?: TFile[]
	orderProxyContractFile?: TFile[]
	arriveAddress?: { code: { value: number, label: string }[], detail: string }
	contractNo?: string
}

export type TLinkInfo = {
	isDeliveryOnOrder: boolean
	isNeedPayForOrder: boolean
	linkVersionId: number
	nextNodeCode: string
	payRatio?: string
	processKey?: string
	deliveryConfig: any
	productLine: number
}
export type TGetSchema = {
	linkInfo: TLinkInfo
	orderType?: number
	chooseBtnShow?: boolean
	isFromConsult?: boolean
	FormIndex: number
	detail?: any
	state?: TOrderState
	dict?: any
	addressList?: any
	setAddressList?: React.Dispatch<any>
	addressOptions?: OptionType[]
	tableList?: TProduct[]
}
export type TFinancePriceOpen = {
	productionCodeId?: number
	title: string
	open: boolean
	applicantType: number
	applicantId: number
	receiverCompanyId: number
	productLine?: number
	showNoData?: boolean
	index?: number | { index: number }[]
	commodityId?: number
	isBatchAssociate?: boolean
	isNotErLei?: boolean
	commodityKeyList?: any[]
	orderType: number
	projectId?: number
}
export type TConsultOpen = {
	opptyProjectId?: any
	open: boolean
	orderType: number
	model?: string
	status?: number
	productLine?: number
	index: number
	commodityId?: number
}
export type customizedObj =
	| {
		commodityModel?: string
		commodityCode?: string
		infoVO: TInfoVO[]
		isUserCustomization: number // 是否用户自定义1是0否
		userCustomizationContent: string // 用户自定义内容
		relatedFileList: {
			classification: number // 分类 数据字典dict_code为finance_file_classification的枚举值
			id: number
			name: string
			source: number //文件来源，数据字典dict_code为finance_file_source的枚举值
			sourceId: number // 来源ID，根据文件来源source确定含义
			type: number //文件类型，数据字典dict_code为finance_file_type的枚举值
		}[]
	}
	| undefined
export type TInfoVO = {
	deliveryPeriod: number
	detail: string
	id: number
	instruction: string
	name: string
	nonstandardPointItemId: number
	quotationPriceListCustomId: number
}
export type invoiceType = {
	ticketCollectionDowntownName: string
	ticketCollectionDowntownCode: string | number
	ticketCollectionCityCode: string | number
	ticketCollectionCityName: string
	contactPhone: string
	ticketCollectionDetailAddress: string
	ticketCollectionMail: string
	type: string | number
	ticketCollectionProvinceCode: string | number
	ticketCollectionProvinceName: string
	taxpayerCode: string | number
	id: number
	invoice_type: number
	invoiceTitle: string
	ticketCollector: string
}

export type TSubmitData = {
	contractOrTechnologyFile?: TFile[]
	companyWarehouseCode: any
	userCustomizationContent?: string
	userCustomization?: boolean
	isEditCommodity: boolean
	customizedFileList: { fileName: string; commodityFileId: number }[] | undefined
	customizedItemList:
	| {
		commodityNonstandardPointItemId: any
		deliveryPeriod: any
		detail: any
		id: any
		instruction: any
		name: any
	}[]
	| null
	customized: { isUserCustomization: any; userCustomizationContent: any; id: any }
	arriveAddress: { code: { label: string; value: number }[]; detail: string }
	goodsList?: TProduct[]
	linkInfo?: TLinkInfo
	productLine?: number
	oppty?: any
	send_type?: string
	send_way?: string
	warehouseCode?: string
	directFile?: TFile[]
	pickupTime?: string
	warehouseCode2?: string
	selfPickupFile?: TFile[]
	delivery?: any
	invoice?: invoiceType[]
	opptyInfo?: TProject
	projectCode?: string
	bidFile?: TFile[]
	nonStandardFile?: TFile[]
	address?: string
	testReport?: string
	reportContentSpecialRequest?: TFile[]
	orderProxyContractFile?: TFile[]
	plannedDeliveryTime?: string
}[]
export type TDeliveryType = {
	deliveryMethodList: string[]
	deliveryType: string
	id: number
}
export type TAppointPriceOpen = {
	channelOutletsId?: number
	parentChannelOutletsId: number
	regionCode?: number,
	title: string
	open: boolean
	showNoData: boolean
	selectedRowKeys: React.Key[]
	productLine?: number
	index?: { index: number }[]
	isBatchAssociate?: boolean
	isRelation?: boolean
	commodityKeyList?: any[]
}
export type TBasePriceArr = {
	commodityId: number
	price: number
	productionCodeId?: number
}
export type TAppointPriceArr = {
	priceCommodityVOList: { commodityId: number; productionCodeId?: number; price: number; relationId?: number; availableRebateNum?: number }[]
	type: number
	name: string
	priceId: number
	specifiedPriceId?: number
	commodityId?: number
	id?: number
	price?: number
	productionCodeId?: number
}
export type TRebatePriceArr = {
	availableRebateNum: number
	id: number
	name: string
	commodityId: number
	numConfig?: number
	price: number
	relationId: number //价格明细ID
	type: number //
}
export type TPageHandle = {
	pageLoading: boolean
	btnLoading: boolean
	canSubmit: boolean
	isFromConsult: boolean // 是否咨询单直接下单
	itemNum: number
	totalNum: number
	tableData: productColumns[]
	addressList: any
	addressOptions?: OptionType[]
}