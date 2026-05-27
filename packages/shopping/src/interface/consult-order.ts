import {
	CONSULT_ORDER_TEMPLATE_TYPE,
	CONSULT_SOURCE_TYPE
} from '@/views/consult/consult-order/delivery/order-delivery/config'
import { DrawerProps } from 'antd'
import { IResponseData } from './api'

export interface IConsultFobDeliveryItem {
	categoryId: number
	categoryName: string
	consultOrderDeliveryId: number
	createdBy: number
	createdTime: string
	model: string
	remark: string
	updatedBy: number
	updatedTime: string
	code?: string
	skuCodeApplyStatus?: string
}

// 货期咨询列表
export interface IConsultFobListItem {
	applicationTime: string
	categoryId: number
	categoryName: string
	code: string
	consultType?: number
	createdBy: number
	createdByName: string
	deliveryItemPageResultDTOS: IConsultFobDeliveryItem[]
	engineeringDescription: string
	id: number
	model: string
	opptyProjectId: number
	orgId: number
	participationMode: number
	projectCode: string
	projectName: string
	projectProgress: number
	projectStatus: number
	replyPageListVO: IReplyPageListItem
	rootOrgId: number
	rootOrgName: string
	sourceType: number
	status: number
	statusActionList: string[]
	todoTasks: ITodoTasks[]
	processInstanceId?: string
	innerProcessInstanceId?: string
	processInstanceIdList?: string[]
	estimatedAmount?: number
}

interface ITodoTasks {
	assignee: number
	assigneeName: string
	formKey: string
	id: number
	processInstanceId: string
	taskId: string
	taskKey: string
	taskName: string
}

/** 编辑回显 */
export interface IEditConsultOrderDeliveryDetail {
	applicationPerson: string
	applicationTime: string
	applicationPersonPhone?: string
	code: string
	consultType: number
	engineeringDescription: string
	id: number
	opptyProjectId: number
	consultDeliveryItemVOList: IConsultDeliveryVOListItem[]
	sourceId?: number
	sourceType?: CONSULT_SOURCE_TYPE
	deliveryReplyVO?: IOrderDeliveryReplyVO
	status: number
	relationId?: number
}
interface ConsultOrderDeliveryItem {
	availablePackQuantity?: number
	id: number;
	code?: string
	consultOrderDeliveryId: number;
	consultOrderDeliveryItemId: number;
	financeQuotationItemId: number | null;
	financeQuotationPriceListId: number;
	materialName: string;
	materialCode: string;
	unit: string;
	quantity: number;
	total: number | null;
	createdTime: string | null;
	updatedTime: string | null;
	createdBy: number | null;
	updatedBy: number | null;
}
export interface IOrderDeliveryReplyVO {
	applicationModel: string
	applicationModelCommodityId: number
	categoryId: number
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	deliveryCycle: number
	description: string
	financialQuotation: number
	id: number
	productType: number
	referenceModel: string
	referenceModelCommodityId: number
	referenceModelMaterialCode: string
	selectionReportFile: string
	series: string
}

export interface IConsultDeliveryVOListItem {
	financeQuotaId?: number
	financeQuotaCode?: string
	financialQuotaId?: number
	ambientTemperature: string
	categoryId: number
	commodityId: number
	corrosiveSubstances: number
	envConditions: string
	file: string
	fixedOrVariableFrequency: number
	heatingConditions: string
	isMandatoryFulfillmentItem: number
	marketConditions: number
	model: string
	nonstandardPointExplain: string
	nonstandardPointItemId: string
	qty: number
	refrigerationConditions: string
	usageEnv: number
	usageScenarios: number
	deliveryItemId?: number
	templateType?: CONSULT_ORDER_TEMPLATE_TYPE
	selectionChecklist: string
	selectionNum: string
	selectionReportFile: string
	urgentLevel?: number
	isRepeatConsult: number
	series: string
	code?: string
	materialVOList?: ConsultOrderDeliveryItem[]
}
// 咨询答复vo，包含产品选型、交货周期和待报价
interface IDeliveryReply {
	applicationModel: string
	applicationModelCommodityId: number
	categoryId: number
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	deliveryCycle: number
	description: string
	financialQuotation: number
	id: number
	productType: number
	referenceModel: string
	referenceModelCommodityId: number
	referenceModelMaterialCode: string
	selectionReportFile: string
	series: string
}
// 核价答复vo列表
interface IPricingRepliesItem {
	adjustmentType: number
	code: string
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	id: number
	qty: number
}

// 采购答复vo
interface IProcurementReply {
	compressorProcurementCycle: number
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	id: number
	inverterProcurementCycle: number
	longTermProcurementCycle: number
	shellProcurementCycle: number
}

// 生产答复vo
interface IProductionReply {
	compressorProductionDays: number
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	id: number
	isCompressorStock: number
	wholeMachineProductionCycle: number
}
// 技术答复vo
interface ITechnicalReply {
	compressorNonstandardDesc: string
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	graphicAndTextDevCycle: number
	id: number
	inverterNonstandardDesc: string
	isCompressorNonstandard: number
	isInverterNonstandard: number
	isShellNonstandard: number
	longTermDevCycle: number
	shellNonstandardDesc: string
}

/** 查看回显 */
export interface IConsultOrderDeliveryDetail {
	ambientTemperature: string
	applicationPerson: string
	applicationTime: string
	categoryId: number
	code: string
	itemCode: string // 咨询子单号
	commodityId: number
	consultType: number
	corrosiveSubstances: number
	deliveryReply: IDeliveryReply
	engineeringDescription: string
	envConditions: string
	file: string
	fixedOrVariableFrequency: number
	heatingConditions: string
	id: number
	isMandatoryFulfillmentItem: number
	marketConditions: number
	model: string
	nonstandardPointExplain: string
	nonstandardPointItemId: string
	opptyProjectId: number
	pricingReplies: IPricingRepliesItem[]
	procurementReply: IProcurementReply
	productionReply: IProductionReply
	qty: number
	refrigerationConditions: string
	technicalReply: ITechnicalReply
	usageEnv: number
	usageScenarios: number
	status: number
	replyDeviceDetailsVO: IReplyDeviceDetailsVO
	applicationPersonPhone?: string
}

// 腐蚀物质信息
export interface IMachineEnvItem {
	id: number
	name: string
	usageScenariosId: number
}

// 通用模板水机使用场合信息
export interface IUsageEnvItem {
	id: number
	name: string
	usageEnvironmentId: number
}

export interface INonstandardPointListItem {
	deliveryPeriod: number
	id: number
	instruction: string
	name: string
	note: string
}

export interface ICategoryListItem {
	disable: boolean
	id: number
	level: number
	name: string
	parentId: number
	children?: ICategoryListItem[]
}
// 获取大小机组
export interface IMachineTypeItem {
	categoryId: number
	createdBy: number
	createdTime: string
	id: number
	machineType: CONSULT_ORDER_TEMPLATE_TYPE
	remark: string
	updatedBy: number
	updatedTime: string
}

/** 二类下订单数据 */
export interface IReplyDeviceDetailsSecondOrderListItem {
	commodityCode: string
	commodityId: number
	consultOrderDeliveryId: number
	deliveryTime: number
	greeCommodityModel: string
	productType: number
	quantity: number
	selectionNum: number
	commodityAttribute: number
}

export interface IReplyPageListItem {
	applicationCommodityCode: string
	applicationModel: string
	applicationModelCommodityId: number
	categoryId: number
	consultOrderDeliveryId: number
	consultOrderDeliveryItemId: number
	deliveryCycle: number
	description: string
	financialQuotation: number
	id: number
	productType: number
	referenceModel: string
	referenceModelCommodityId: number
	referenceModelMaterialCode: string
	selectionReportFile: string
	series: string
	commodityAttribute: number
}

export interface IConsultSubmitOrderListItem {
	replyOrderVO?: IReplyPageListItem
	replyDeviceDetailsOrderList?: IReplyDeviceDetailsSecondOrderListItem[]
	code: string
	consultOrderDeliveryId: number
	opptyProjectId: number
	selectionChecklist?: string
	consultType: number
	selectionNum?: number
	remark?: string // 无法引用商品
}

/** 二类订单答复内容设备明细表 */
export interface IDeviceDetailVOListItem {
	assemblyFeeTotalInclTax: number
	consultOrderDeliveryId: number
	consultOrderDeliveryReplyId: number
	deliveryTime: number
	deviceDetailId: number
	deviceNum: string
	factoryForm: string
	factoryPrice: number
	productType: number
	quantity: number
	ratedAirflow: number
	series: string
	subtotalInclTax: number
	totalUnitPriceInclTax: number
	unitModel: string
	unitPriceInclTax: number
}

/** 二类咨询订单答复内容 */
export interface IReplyDeviceDetailsVO {
	additionalNotes: string
	deviceDetailVOList: IDeviceDetailVOListItem[]
	quoteIncludesTax: number
	replyId: number
	requestExpirationDate: string
	requestValidityPeriod: number
}

export interface MyDrawerProps extends DrawerProps {
	type: number
	state: TShowType //showType =see 是查看，receive是接单， approval 是审批
	loading?: boolean
	statusActionList?: string[]
}
export type TShowType = {
	id: number
	processInstanceId?: string
	showType: string
	consultType?: number
	status?: number
	showApproveRecord?: boolean
	apiFn?: (data: any) => Promise<IResponseData<any>>
}