export interface IProjectOpen {
    open: boolean
    type: 'see' | 'approve'
    id?: number | string
    processInstanceId?: number | string
    processInstanceIdList?: number[] | string[]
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
	consultMaterialList?: string
	consultDelivery: boolean
	consultPrice: boolean
	consultPricingInfo: boolean
	technologyFile?: string
	technologyRequirement?: string
    isSpecifiedManufacturer?: number
    specifiedManufacturer?: string
    equipmentModel?: string
    equipmentModelMaterialCode?: string
    referConsultTechnologyId?: number | string
}

export interface IDetailValue {
    // id: number
    applicationPerson: string
    opptyId: number
    
    categoryId?: number | string
    commodityId?: number | string
    model?: string
    file?: string
    selectionRequirement?: string
    consultDelivery?: string
    consultPrice?: string
    technologyFile?: string
    technologyRequirement?: string
    itemInfoVO: TechnologyItemDTO
    processInstanceId: string
    
    innerProcessInstanceId?: string
    processInstanceIdList?: string[]
    applicationPersonPhone?: string 	// 申请人联系电话
    commercialToolVO: {
        id?: number
        applicationTime: number
        code: string
        consultType: number
        correspondingBusinessDept?: number,
        engineeringDescription?: string,
        opptyProjectId: number
        status: number
    },
    replyVOList: IReplyDTO[]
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
}

export interface IReplyDTO {
	id?: number | string
	consultCommercialToolId?: number | string
	consultCommercialToolItemId?: number | string
	file?: string
	replyContent?: string 
	replyModule?: number | string
	materialItemList?: MaterialItemVOList[];
    materialItemVOList?: MaterialItemVOList[];
}