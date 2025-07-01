import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

export interface IOpptyProjectAddressVO {
	provinceName: string
	provinceCode: string
	cityName: string
	cityCode: string
	downtownName: string
	downtownCode: string
	detailAdress: string
}

export interface IProjectDetail {
	id: number | string
	engineeringDescription: string
	projectType: number
	contractUnit: string
	executiveSubject: string
	executiveSubjectContactName: string
	executiveSubjectContactNo: string
	ownerUnitContactContactNo?: string
	industryCategoryName: string
	industrySegmentationName: string
	projectUseName: string
	estimatedDeliveryTime?: string
	completionDate?: string
	airConditioningArea: number
	floorArea: number
	successRate?: string
	isDesignInstituteImage?: string
	name: string
	participationMode: number
	customerName: string
	opptyInfoCode: string
	opptyInfoName: string
	correspondingBusinessDeptName: string
	opptyProjectAddressVOS: IOpptyProjectAddressVO[]
	tenderingUnit: string
	executiveSubjectContactType: number
	correspondingBusinessDept: number
	projectCode: string
	projectProgress: number
	executiveSubjectSource: number
	executiveSubjectChannelOutletsId: number
}

export interface IConsultTechnology {
	id: number
	consultType: number
	code: string
	status: number
	applicationTime: number
	opptyId: number
	opptyProjectId: number
	engineeringDescription: string
	rootOrgId?: number | string
	orgId?: number | string
	applicant: string
}

export interface ITechnologyItem {
	id: number
	code: string
	consultTechnologyId: number
	categoryId: number
	commodityId?: number | string
	model?: string
	selectionRequirement: string
	file: string
	consultDelivery: boolean
	consultPrice: boolean
	consultPricingInfo: boolean
	technologyFile?: string
	technologyRequirement?: string
	categoryName?: string
}

export type ITechnologyReply = {
	id: number
	consultTechnologyId: number
	consultTechnologyItemId: number
	productType: number
	referenceModelCommodityId?: number | string
	referenceModel: string
	referenceModelMaterialCode: string
	categoryId: number
	series: string
	applicationModelCommodityId?: number | string
	applicationModel: string
	financialQuotation?: number | string
	selectionReport: string
	instruction: string
	technologyRequirement?: string
	replyContent?: string
	file?: string
}

export interface ITechnologyReplyPricingDTOS {
	id: number
	consultTechnologyId?: number | string
	consultTechnologyItemId?: number | string
	code: string
	qty: number
	type: number
	modelOrName: string
	commodityCode: string
	unit: string
	createdTime?: string
	updatedTime?: string
	createdBy?: string
	updatedBy?: string
}

export interface ISeriesTree {
	id: number
	name?: string
	level?: number
	parentId?: number
	disable?: boolean
	children: ISeriesTree[]
}

export interface ViewTechnologicalConsult {
	consultTechnology: IConsultTechnology
	technologyItem: ITechnologyItem
	technologyReply: ITechnologyReply
	technologyReplyPricingDTOS: ITechnologyReplyPricingDTOS[]
}

export type { PContextProps }
