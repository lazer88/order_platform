import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

export interface IOpptyProjectAddressVO {
	provinceName: string;
	provinceCode: string;
	cityName: string;
	cityCode: string;
	downtownName: string;
	downtownCode: string;
	detailAdress: string;
}

export interface IProjectDetail {
	id?: number | string;
	projectType: number;
	contractUnit: string;
	executiveSubject: string;
	executiveSubjectContactName: string;
	executiveSubjectContactNo: string;
	ownerName: string;
	ownerUnitContactName?: string;
	ownerUnitContactContactNo?: string;
	bidEndDate?: string;
	bidDocument?: string;
	bidDocumentName?: string;
	bidType?: any;
	industryCategoryName: string;
	industrySegmentationName: string;
	projectUseName: string;
	estimatedDeliveryTime?: string;
	completionDate?: string;
	airConditioningArea: number;
	floorArea: number;
	successRate?: string;
	isDesignInstituteImage?: string;
	name: string;
	projectStatus?: string;
	isBid?: boolean;
	participationMode: number;
	designInstituteInfo?: any;
	designInstituteContactName?: string;
	designInstituteContactNo?: string;
	informationSources?: any;
	strategicContractCode?: any;
	contractId?: any;
	crossRegionType: number;
	crossRegionApproveResult?: any;
	regionalProjectIntroduction?: any;
	directSubordinateUnit?: any;
	projectFileList?: any;
	customerName: string;
	opptyInfoCode: string;
	opptyInfoName: string;
	opptyProjectInfoCode?: any;
	correspondingBusinessDeptName: string;
	opptyProjectAddressVOS: IOpptyProjectAddressVO[];
	tenderingUnit: string;
	tenderingUnitContactName?: any;
	tenderingUnitContactNo?: any;
	industryCategoryId: number;
	industrySegmentationId: number;
	projectUse: number;
	informationSourcesContent?: any;
	contractName?: any;
	ownerUnitContactType?: any;
	tenderingUnitContactType?: any;
	designInstituteContactType?: any;
	executiveSubjectContactType: number;
	correspondingBusinessDept: number;
	projectCode: string;
	projectProgress: number;
	executiveSubjectSource: number;
	executiveSubjectChannelOutletsId: number;
}

export interface IConsultTechnology {
	id: number;
	consultType: number;
	code: string;
	status: number;
	applicationTime: number;
	opptyId: number;
	opptyProjectId: number;
	engineeringDescription: string;
	rootOrgId?: any;
	orgId?: any;
	applicant: string;
}

export interface ITechnologyItem {
	id: number;
	code: string;
	consultTechnologyId: number;
	categoryId: number;
	commodityId?: any;
	model?: any;
	selectionRequirement: string;
	file: string;
	consultDelivery: boolean;
	consultPrice: boolean;
	consultPricingInfo: boolean;
	technologyFile?: any;
	technologyRequirement?: any;
}

export type ITechnologyReply = {
	id: number;
	consultTechnologyId: number;
	consultTechnologyItemId: number;
	productType: number;
	referenceModelCommodityId?: any;
	referenceModel: string;
	referenceModelMaterialCode: string;
	categoryId: number;
	series: string;
	applicationModelCommodityId?: any;
	applicationModel: string;
	financialQuotation?: any;
	selectionReport: string;
	instruction: string;
	technologyRequirement?: any;
	replyContent?: any;
	file?: any;
}

export interface ITechnologyReplyPricingDTOS {
	id: number;
	consultTechnologyId?: any;
	consultTechnologyItemId?: any;
	code: string;
	qty: number;
	type: number;
	modelOrName: string;
	commodityCode: string;
	unit: string;
	createdTime?: any;
	updatedTime?: any;
	createdBy?: any;
	updatedBy?: any;
}

export interface ISeriesTree {
	id: number;
	name: string;
	level: number;
	parentId: number;
	disable?: any;
	children: ISeriesTree[];
}

export type { PContextProps }
