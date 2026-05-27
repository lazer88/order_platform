export interface ICommodityDetailListItem {
	categoryId: number
	categoryNamePath: string
	categoryType: number
	commodityModel: string
	consultationCode: string
	deliveryPeriod: number
	id: number
}

export interface ICreateCommodityManualParams {
	detailList: Partial<ICommodityDetailListItem>[]
	id?: number
}

interface ICommodityManualCategory {
	id: number
	name: string
	pathIdList: any[]
	pathName: string
}

export interface ICommodityManualEntryDetailVOListItem {
	categoryType: number
	categoryVO: ICommodityManualCategory
    commodityModel: string
    commodityCode: string
	consultationItemCode: string
	deliveryPeriod: number
    manualEntryDetailId: number
    unit: string
}

export interface ICommodityManualDetail {
	commodityManualEntryDetailVOList: ICommodityManualEntryDetailVOListItem[]
	manualEntryId: number
}


export interface ICommodityManualEntryApprovalDetailListItem {
  categoryNamePath: string
  commodityModel: string
  consultationCode: string
  deliveryPeriod: number
}

export interface ICommodityManualEntryApprovalDetail {
  commodityManualEntryDetailVOList: ICommodityManualEntryApprovalDetailListItem[]
  submittedTime: string
  submitter: string
}

export interface ICommodityDimension {
    applicationDimension: number
    categoryPathName: string
    code: string
    hasSubCode: boolean
    id: number
    model: string
    productionCodeInfoList: IDimensionProductionCodeInfoListItem[]
}

export interface IDimensionPropertyInfoListItem {
  propertyName: string
  propertyValue: string
}

export interface IDimensionProductionCodeInfoListItem {
  displayName: string
  isConfig: boolean
  productionCode: string
  productionCodeId: number
  propertyInfoList?: IDimensionPropertyInfoListItem[]
  status: number
}
