export interface ITitleValue {
    itemCode?: string                   // 咨询子单号
    code?: string                       // 咨询单号
    applicant?: string                  // 申请人
    applicationPersonPhone?: string     // 申请电话
    applicationTime?: number            // 申请时间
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

export interface IConsultTechnology {
	id: number
	consultType: number
	code: string
	status: number | string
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

export interface ICommercialValue {
    itemInfoVO?: ItemInfoVO
    projectDetail?: IProjectDetail
    commercialToolVO?: IConsultTechnology
	replyVOList?: ReplyVOList[];
}

export interface ItemInfoVO {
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
    isSpecifiedManufacturer?: number
    specifiedManufacturer?: string
	referConsultTechnologyId?: number
	equipmentModel?: string
	equipmentModelMaterialCode?: string
	consultMaterialList?: string
}

export interface CommercialToolVO {
	id: number;
	consultType: number;
	code: string;
	status: string;
	applicationTime: number;
	opptyProjectId: number;
	correspondingBusinessDept: number;
	engineeringDescription: string;
	rootOrgId: number;
	orgId: number;
	createdTime: number;
}

export interface MaterialItemVOList {
	id: number;
	consultCommercialToolId: number;
	consultCommercialToolItemId: number;
	consultCommercialToolReplyId: number;
	commodityInstockStatus?: number;
	categoryId?: number;
	categoryPathName?: string;
	model?: string;
	qty?: number;
	unit?: number;
	commodityCode: string;
	brand?: string;
	noCode?: number | number[] | boolean;
}

export interface ReplyVOList {
	id?: number;
	consultCommercialToolId?: number;
	consultCommercialToolItemId?: number;
	replyModule?: number;
	replyContent?: string;
	file?: string;
	materialItemVOList?: MaterialItemVOList[];
}

export interface ICapions {
	name: string; 
	id: number | string
	children?: ICapions[]
}

export interface IReplyDTO {
	id?: number | string
	consultCommercialToolId?: number | string
	consultCommercialToolItemId?: number | string
	file?: string
	replyContent?: string 
	replyModule?: number | string
	materialItemList?: MaterialItemVOList[];
}

export interface ICommercialParams {
	actTaskHandleDTO?: ActTaskHandleDTO
	id?: number | string
	replyDTO?: IReplyDTO
	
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

// export interface RootObject {
// 	commercialToolVO: CommercialToolVO;
// 	itemInfoVO: ItemInfoVO;
// 	replyVOList: ReplyVOList[];
// }