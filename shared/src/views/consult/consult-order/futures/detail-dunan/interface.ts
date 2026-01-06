import { FormInstance } from '@shared/deps/antd'
import { Key } from '@shared/deps/react'

export type TabState = {
	loading: boolean
	data: any[]
	total: number
}
export type ConsultData = {
	invisibleFieldTags?: string[]
	applicationPersonPhone?: string
	ambientTemperature?: string
	applicationPerson?: string
	applicationTime?: string
	code?: string
	itemCode?: string
	categoryId?: number
	commodityId?: number
	consultType?: number
	corrosiveSubstances?: number
	corrosiveSubstancesName?: number
	deliveryReply?: TDeliveryReply
	engineeringDescription?: string
	envConditions?: string
	file?: string
	fixedOrVariableFrequency?: string
	heatingConditions?: string
	id?: number
	isMandatoryFulfillmentItem?: number
	isRepeatConsult?: number
	itemHistoryConsultList?: THistoryColumns
	marketConditions?: number
	model?: string
	nonstandardPointExplain?: string
	nonstandardPointItemId?: string
	nonstandardPointItemNameList?: string[]
	opptyProjectId?: number
	pricingReplies?: TPricingReplies
	procurementReply?: TProcurementReply
	productionReply?: TProductionReply
	qty?: number
	refrigerationConditions?: string
	sourceType?: number
	status?: number
	technicalReply?: TTechnicalReply
	usageEnv?: number
	usageEnvName?: number
	usageScenarios?: number
	usageScenariosName?: number
	replyDeviceDetailsVO?: TReplyDeviceDetailsVO
	selectionChecklist?: string
	selectionNum?: string
	urgentLevel?: number
	historyDeliveryDetail?: ConsultData
}

type TDeliveryReply = {
	additionalNotes?: string
	applicationModel?: string
	applicationModelCommodityId?: number
	categoryId?: number
	consultOrderDeliveryId?: number
	consultOrderDeliveryItemId?: number
	deductionPoints?: string[]
	deliveryCycle?: number
	description?: string
	financialQuotation?: number
	id?: number
	otherDescription?: string
	productType?: number
	projectUnitQty?: number
	quoteIncludesTax?: number
	referenceModel?: string
	referenceModelCommodityId?: number
	referenceModelMaterialCode?: string
	requestExpirationDate?: string
	requestValidityPeriod?: number
	selectionRating?: number
	selectionReportFile?: string
	secondClassReplyOption?: string
	series?: string
	unitSpecificationQuantity?: number
}
type TReplyDeviceDetailsVO = {
	additionalNotes?: string
	deviceDetailVOList?: any
	quoteIncludesTax?: number
	replyId?: number
	requestExpirationDate?: string
	requestValidityPeriod?: number
}
export type TPricingReplies = {
	type?: number
	code?: string
	consultOrderDeliveryId?: number
	consultOrderDeliveryItemId?: number
	id?: number
	qty?: number
}
type TProcurementReply = {
	compressorProcurementCycle?: number
	consultOrderDeliveryId?: number
	consultOrderDeliveryItemId?: number
	id?: number
	inverterProcurementCycle?: number
	longTermProcurementCycle?: number
	shellProcurementCycle?: number
}
type TProductionReply = {
	compressorProductionDays?: number
	consultOrderDeliveryId?: number
	consultOrderDeliveryItemId?: number
	id?: number
	isCompressorStock?: number
	wholeMachineProductionCycle?: number
}
type TTechnicalReply = {
	compressorNonstandardDesc?: string
	consultOrderDeliveryId?: number
	consultOrderDeliveryItemId?: number
	graphicAndTextDevCycle?: number
	id?: number
	inverterNonstandardDesc?: string
	isCompressorNonstandard?: number
	isInverterNonstandard?: number
	isShellNonstandard?: number
	longTermDevCycle?: number
	nonstandardDescription?: string
	shellNonstandardDesc?: string
}
export interface IFormConfigItem {
	widget: string
	label: string
	required?: boolean | ((form: FormInstance, idx?: number) => boolean)
	span?: number
	props?: Record<string, any>
	key: string
	spread?: boolean
	shouldUpdate?: {
		key: string
		updateOptions?: boolean
	}
}

export interface IListConfigItem {
	title: string
	configList: IListConfigListItem[]
}

export interface IListConfigListItem<T = any> {
	label: string
	key: string
	span?: number
	labelCol?: number
	wrapperCol?: number
	labelStyle?: React.CSSProperties
	render?: (data?: T) => JSX.Element | string
}
export interface IOpptyPermissionKeyRes {
	visibleFieldTags: string[]
	editableFieldTags: string[]
}

export type THistoryColumns = {
	consultType: number | undefined
	id: Key
	code: string
	consultOrderDeliveryId: number
	series: string
	consultCreatedTime: number
	processInstanceId: string
}
export type TProductColumns = {
	reviewNo?: string
	deviceDetailId?: number //设备明细表id
	series: string
	deviceNum: string
	unitModel: string
	productType?: string
	deliveryTime?: string
	ratedAirflow: string
	quantity?: string
	factoryForm?: string
	greeCommodityModel?: string
	unitPriceInclTax: string //机组价格
	unitElectricalPriceInclTax: string //电气价格
	unitSparePartsPriceInclTax: string //散件拼装费
	totalUnitPriceInclTax: string //机组汇总价格
	subtotalInclTax: string //小计价格
	assemblyFeeTotalInclTax: string //拼装费总价格
	factoryPrice?: string
}
