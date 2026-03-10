import { SetState } from '@shared/deps/ahooks'
import { ButtonProps as DefaultButtonProps } from 'antd'
import { ReactNode } from 'react'
import { IResponseData } from '../../login/interface'
import { ParamsProps } from "@/components/approval/interface"
import { FormInstance as FormRenderInstance } from "@/components/form-render"
import { FormInstance } from "@shared/deps/antd"
// import type { FCP as AFCP } from '@/components/approval'

interface ButtonProps extends DefaultButtonProps {
	show?: boolean
}

interface AFCP {
	see?: boolean
	className?: string
	cancelButtonProps?: ButtonProps
	okButtonProps?: ButtonProps
	footer?: ReactNode
	children?: ReactNode
	subtractHeight?: number
	onAsyncEffect?: () => Promise<void>
	isDrawer?: boolean
	id?: number
	path?: string
	processInstanceId?: string
	showProgressName?: boolean
}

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
	estimatedAmount?: number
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
	applicationPersonPhone?: string		// 申请人号码
	remark?: string[]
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
	evaluationStatus?: number	// 销司评价状态（0-默认状态，1-待评价，2-已评价）
	replyTimeliness?: number
	technicianAttitude?: number
	unsatisfiedReason?: string
	meetProjectRequirement?: number
}

export type ITechnologyReply = {
	id: number
	consultTechnologyId: number
	consultTechnologyItemId: number
	productType?: number | string
	referenceModelCommodityId?: number | string
	referenceModel: string | any
	referenceModelMaterialCode: string
	categoryId: number
	series: string
	applicationModelCommodityId?: number | string
	applicationModel: string | any
	financialQuotation?: number | string
	selectionReport?: string
	instruction: string
	technologyRequirement?: string
	replyContent?: string
	file?: string
	needTechReply?: number
	businessInstruction?: string
	businessFile?: string
	businessInternalInstruction?: string
	businessInternalFile?: string
	internalReplyContent?: string
	internalFile?: string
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
	warningMsg?: string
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

export interface IProductTechnologyParams {
	actTaskHandleDTO?: ActTaskHandleDTO
	id?: number | string
	technologyReplyDTO?: TechnologyReplyDTO
	technologyReplyPricingDTOS?: TechnologyReplyPricingDTO[]
	technologyReplySjbDTO?: TechnologyReplyDTO
	technologyReplyPricingSjbDTOS?: TechnologyReplyPricingDTO[]
}

interface ActTaskHandleDTO {
	actionName?: string
	actionType?: number
	businessDataJson?: string
	content?: string
	fileList?: FileItem[]
	processInstanceId?: string
	remark?: string
	taskId?: string
	taskKey?: string
	variablesMap?: Record<string, any>
}

interface FileItem {
	createdBy?: number
	createdTime?: string
	fileName?: string
	fileUrl?: string
	id?: number
	isDeleted?: boolean
	remark?: string
	taskId?: string
	updatedBy?: number
	updatedTime?: string
}

export interface TechnologyReplyDTO {
	applicationModel?: string
	applicationModelCommodityId?: number
	categoryId?: number
	consultTechnologyId?: number
	consultTechnologyItemId?: number
	createdBy?: number
	createdTime?: string
	file?: string
	financialQuotation?: number
	id?: number
	instruction?: string
	productType?: number
	referenceModel?: string
	referenceModelCommodityId?: number
	referenceModelMaterialCode?: string
	remark?: string
	replyContent?: string
	selectionReport?: string
	series?: string
	updatedBy?: number
	updatedTime?: string
	consultOrderDeliveryId?: string | number
	productionCodeId?: string | number
	needTechReply?: number
	businessInstruction?: string
	businessFile?: string
}

interface TechnologyReplyPricingDTO {
	code: string
	commodityCode: string
	consultTechnologyId: number
	consultTechnologyItemId: number
	createdBy: number
	createdTime: string
	id: number
	modelOrName: string
	qty: number
	remark: string
	type: number
	unit: string
	updatedBy: number
	updatedTime: string
}

// 答复类型 1是商经部 2是商技部 3是商经部最终答复销售公司 4是商经部其他科室答复
type IReplyType = 1 | 2 | 3 | 4

export interface ICommodityApi {
	commodityPageForConsultOrderV2: (params: object) => Promise<IResponseData<any>>
	commodityPageForConsultOrderV3: (params: object) => Promise<IResponseData<any>>
}

export interface ITechnologySubmit  {
	onParamsHandler: (() => Promise<ParamsProps>) | undefined
	setBtnLoading: React.Dispatch<React.SetStateAction<boolean>>
	technologyApprovalCompleteTask: (data: object) => Promise<IResponseData<any>>
	setProjectOpen: SetState<{
		open: boolean
	}>
	onReset: () => void
	consultTechnology?: IConsultTechnology
	isReplyForm: React.RefObject<FormRenderInstance>
	checkEditPermission: Record<string, Record<string, {
		check: boolean;
		edit?: boolean;
		name?: string;
	}>>
	commerceReplyMethod: React.RefObject<FormRenderInstance>
	replyMethod: React.RefObject<FormRenderInstance>
	projectDetail?: IProjectDetail
	detail: { id: number | string }
	consultForm: React.RefObject<FormRenderInstance>
	pricingingform: FormInstance<any>
	commerceConsultForm: React.RefObject<FormRenderInstance>
	pricingingSJBform: FormInstance<any>
	techReplyForm: React.RefObject<FormRenderInstance>
	addConsultForm: React.RefObject<FormRenderInstance>
	SJBOpen: boolean
	commerceAddConsultForm: React.RefObject<FormRenderInstance>
	state: {
		id: number | string
		processInstanceId?: string
	}
	technologyReplyPricingSJBDTOS: {
		pricingReplies: ITechnologyReplyPricingDTOS[];
	} | undefined
	setModalData: SetState<{
		visible: boolean;
		title: string;
		onCancel: () => void;
		description: string;
		content: JSX.Element;
		warningMsg: string;
		tableContent: JSX.Element;
		onConfirm: () => void;
	}>
}

export type { PContextProps, IReplyType }
