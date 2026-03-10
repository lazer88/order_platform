
export interface ITechnologyItemDTOS {
    categoryId?: number | string
    commodityId?: number | string
    model?: string
    file?: string
    selectionRequirement?: string
    id: number
    categoryName?: string
    consultPricingInfo?: boolean
	code?: string
}

export interface ISeriesTree {
	id: number
	name?: string
	level?: number
	parentId?: number
	disable?: boolean
	children: ISeriesTree[]
}

export interface IProjectOpen {
    open: boolean
    detailValue: IDetailValue | null
    type: 'see' | 'approve'
}

export interface IOtherDrawer {
    open: boolean
    id: number
    processInstanceId: string
	innerProcessInstanceId?: string
	processInstanceIdList?: string[]
	status?: number
	isShowEvaluation?: boolean
}


export interface TechnologyItemDTO {
	id: number
	code: string
	consultTechnologyId: number
	categoryId: number
	categoryName: string
	commodityId: number
	model: string
	selectionRequirement: string
	file: string
	consultDelivery: boolean
	consultPrice: boolean
	consultPricingInfo: boolean
	technologyFile?: string
	technologyRequirement?: string
	evaluationStatus?: number	// 销司评价状态（0-默认状态，1-待评价，2-已评价）
	replyTimeliness?: number
	technicianAttitude?: number
	unsatisfiedReason?: string
	meetProjectRequirement?: number
}

export type TechnologyReply = {
	id: number
	consultTechnologyId: number
	consultTechnologyItemId: number
	productType: string
	referenceModelCommodityId: number
	referenceModel: string
	referenceModelMaterialCode: string
	categoryId: number
	series: string
	applicationModelCommodityId: number
	applicationModel: string
	financialQuotation?: string
	selectionReport: string
	instruction: string
	technologyRequirement?: string
	replyContent?: string
	file?: string
	technologyConsultReplyType?: number
}

export interface ReplyList {
	id: number
	consultTechnologyId: number
	actionType: number
	processedBy: number
	processedByName: string
	processedByOrgPath: string
	description: string
	createdTime: number
	action: string
}

export type IPricingReplies = {
    type: number
	code: string
	modelOrName: string
	commodityCode: string
	unit: string
	qty: string
}


export interface IDetailValue {
	id: number
	consultType: number
	code: string
	applicationPerson: string
	applicationTime: number
	opptyId: number
	opptyProjectId: number
	engineeringDescription: string
	categoryId?: number | string
	commodityId?: number | string
	model?: string
	file?: string
	selectionRequirement?: string
	consultDelivery?: string
	consultPrice?: string
	technologyFile?: string
	technologyRequirement?: string
	technologyItemDTOS: TechnologyItemDTO[]
	technologyReply: TechnologyReply
	pricingReplies?: IPricingReplies[]
	processInstanceId: string
	status: number
	replyList: ReplyList[]
	innerProcessInstanceId?: string
	processInstanceIdList?: string[]
	applicationPersonPhone?: string 	// 申请人联系电话
	isShowEvaluation?: boolean
}

