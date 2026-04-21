import { ColumnsType } from '@shared/deps/antd'

export interface ICreateConsultItem {
    acquirerId: number //受理方id
    applyId: number //申请方
    code?: string //价格咨询单 申请编码	
    inquiryCommodityDTOList: InquiryCommodityItem[]
    opptyProjectId?: number
}
export interface InquiryCommodityItem {
    categoryId: number
    code?: string //询价单号
    commodityCode: string
    commodityId: number
    commodityProductionCode: string
    consultCode: string
    consultId: number
    consultOrderPriceId?: number //订单咨询-价格咨询id
    customItemList: CustomItem[]
    id: number
    materialName: string
    materialType: number
    materialItemId: number
    isCustomize: number //1-定制，0-非定制
    materialDetailList: MenuaterialDetailItem[]
    model: string
    qty: number
    sourceType: number //1:在库商品2:手动填写 :技术咨询单 4:货期咨询单
}
interface CustomItem {
    commodityNonstandardPointItemId: number
    id: number
    instruction: string
    name: string
}
interface MenuaterialDetailItem {
    commodityCode: string
    commodityProductionCode?: string
    consultOrderPriceId?: number //订单咨询-价格咨询id
    consultOrderPriceItemId?: number //订单咨询-价格咨询表-条目表id
    id?: number
    modelOrName?: string
    qty: number
    type: number
}

export interface IConsultTableItem {
    acquirerId: number
    acquirerName: string
    applicationTime: string
    code: string
    createdBy: number
    createdByName: string
    createdTime: string
    id: number
    inquiryResultsPrice: number
    itemCode: string[]
    opptyProjectId: number
    orgId: number
    orgTreePathName: string
    priceItemPageResultDTOList: PriceItemPageResultDTO[]
    priceWbmItemPageResultDTOList: PriceWbmItemPageResultDTO[]
    processInstanceId: string
    processInstanceName: string
    projectCode: string
    projectName: string
    remark: string
    rootOrgId: number
    rootOrgName: string
    status: number
    statusActionList: string[]
    taskId?: string
    updatedBy: number
    updatedTime: number
}
export interface PriceItemPageResultDTO {
    commodityCode: string
    commodityProductionCode: string
    consultOrderPriceId: number
    consultItemCode: string
    consultItemId: number
    consultMaterialItemId: number
    createdBy: number
    createdTime: string
    inquiryResultsPrice: number
    isCustomize: number
    itemCode: string
    model: string
    materialType: number
    qty: number
    unit: string
    remark: string
    updatedBy: number
    updatedTime: number
}
export interface PriceWbmItemPageResultDTO {
    code: string
    createdBy: number
    createdTime: number
    inquiryResultsPrice: number
    consultItemCode: string
    consultItemId: number
    consultMaterialItemId: number
    materialName: string
    priceWbmId: number
    productParamsWarrantyAccessoryRequirements: string
    materialType: number
    qty: number
    unit: string
    remark: string
    updatedBy: number
    updatedTime: number
}
export interface PriceConsultDetailHeader {
    acquireName?: string 
    acquirerId: number
    acquirerChannelId?: number
    applicationTime: string
    applyId: number
    applyName: string
    code: string
    createdBy: number
    createdTime: number
    inquiryDescription?: string
    hasApprovalButton: boolean
    id: number
    opptyProjectId: number
    opptyProjectName: string
    opptyProjectCode: string
    orgId: string
    orgName: string
    ownName: string
    priceItemCode: string
    priceWbmItemCode?: string
    priceItemId: number
    processInstanceId?: string
    status: number
    projectInfo: ProjectInfoItem
    wbmPriceItemId?: number
    wbmPricingRecordFlag?: boolean
    materialInfoAnsweringUserId?: number
}

interface ProjectInfoItem {
    airConditioningArea: number
    bidDocument: any
    bidDocumentName: number
    bidEndDate: number
    bidType: number
    completionDate: number
    contractId: number
    contractName: number
    contractUnit:  string
    contractValidEnd: number
    contractValidStart: number
    correspondingBusinessDept:  number
    correspondingBusinessDeptName:  string
    crossRegionApproveResult: number
    crossRegionType: number
    customerName:  string
    designInstituteContactName: number
    designInstituteContactNo: number
    designInstituteContactType: number
    designInstituteInfo: number
    directSubordinateUnit: number
    estimatedDeliveryTime: number
    executiveSubject:  string
    executiveSubjectContactName:  string
    executiveSubjectContactNo:  string
    executiveSubjectContactType:  number
    floorArea: number
    id: number
    industryCategoryId:  number
    industryCategoryName:  string
    industrySegmentationId:  number
    industrySegmentationName:  string
    informationSources: number
    informationSourcesContent: number
    isBid: number
    isDesignInstituteImage: number
    name:  string
    opptyInfoCode:  string
    opptyInfoName:  string
    opptyProjectAddressVOS: {
        cityCode: string
        cityName: string
        createdBy: number
        createdTime: number
        detailAdress: string
        downtownCode: string
        downtownName: string
        id: number
        projectId: number
        provinceCode: string
        provinceName: string
        updatedBy: number
        updatedTime: number 
    }[]
    opptyProjectInfoCode: number
    ownerName:  string
    ownerUnitContactContactNo: number
    ownerUnitContactName: number
    ownerUnitContactType: number
    participationMode:  number
    projectCode:  string
    projectFileList: number
    projectStatus: number
    projectType:  number
    projectUse:  number
    projectUseName:  string
    regionalProjectIntroduction: number
    strategicContractCode:  string
    successRate: number
    tenderingUnit:  string
    tenderingUnitContactName: number
    tenderingUnitContactNo: number
    tenderingUnitContactType: number
    
}

interface PriceConsultCommodityItem {
    businessDeptBusinessRepliedPrice: number
    businessDeptFinanceRepliedPrice: number
    categoryId: number
    categoryPathName: string
    code: string
    commodityCode?: string
    commodityId: number
    commodityProductionCode: string
    consultCode: string
    consultId: number
    consultOrderPriceId: number
    customItemList: 
        {
            commodityNonstandardPointItemId: number
            id: number
            instruction: string
            name: string
        }[],
    financeDeptRepliedPrice: number
    id: number
    inquiryResultsPrice: number
    isCustomize: number
    hasPricingFlag: boolean
    materialDetailList: {
        commodityCode: string
        commodityProductionCode: string
        consultOrderPriceId: number
        consultOrderPriceItemId: number
        id: number
        modelOrName: string
        qty: number
        type: number
    }[],
    model?: string
    qty: number
    status: number
    sourceType: number
    wbmPricingRecordFlag?: boolean
    hasWbmPricingRecord?: boolean
}

enum ACTION {
    VIEW = '查看',
    UPDATE = '编辑',
    SUBMIT = '提交',
    DELETE = '删除',
    APPROVE = '审批单',
    DOWNLOAD = '发票下载'
}

type ColumnsHandlerProps = (config: {
    actions: readonly {
        readonly title: ACTION
        readonly type: 'link' | 'danger'
        readonly key?: string
        readonly click: (value: Partial<IConsultTableItem>) => void
    }[]
    data?: Partial<IConsultTableItem>[]
}) => ColumnsType<Partial<IConsultTableItem>>

export type { ACTION, ColumnsHandlerProps, PriceConsultCommodityItem }