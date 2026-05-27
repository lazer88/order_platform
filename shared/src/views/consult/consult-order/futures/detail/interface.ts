import { FormInstance } from '@shared/deps/antd'

export type TabState = {
	loading: boolean
	data: any[]
	total: number
}
export type ConsultData = {
	materialVOList?: any[]
	financeQuotaCode?: string
	partsCommodityVOList?: any[]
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
	templateType?: number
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
	categoryName?: string
	historyDeliveryDetail?: ConsultData
	diffMap?: ConsultData
}
type TDeliveryReply = {
	applicationModel?: string
	applicationModelCommodityId?: number
	categoryId?: number
	consultOrderDeliveryId?: number
	consultOrderDeliveryItemId?: number
	deliveryCycle?: number
	description?: string
	financialQuotation?: number
	id?: number
	productType?: string
	referenceModel?: string
	referenceModelCommodityId?: number
	referenceModelMaterialCode?: string
	selectionReportFile?: string
	series?: string
}
export type TPricingReplies = {
	unit?: string
	model?: string
	topCode?: string
	signalCode?: string
	warningMsg?: string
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
	satisfyReceiveCondition?: number
	dissatisfyConditionDescription?: string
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
export type TModelOrlData = {
	applicationModel: any
	referenceModel: any
	submitApplicationModelErr?: string
	canSubmitReferenceModel: boolean
}
export interface IPackingMaterialItem {
	financeQuotationItemId?: any
	quantity?: number
	consultOrderDeliveryId: any
	financeQuotationPriceListId: any
	consultOrderDeliveryItemId: any
	deliveryItemId: any
	id: string | number
	materialName?: string
	materialCode?: string
	materialUnit?: string
	packingQuantity?: number
	availablePackQuantity?: number
	appliedPackQuantity?: number
	materialTotalQty?: number
}