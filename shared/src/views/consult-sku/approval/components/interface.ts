export type TProductColumns = {
    commercialCodeMsg?: string
    purchaseCodeMsg?: string
    secondMsgType?: number
    secondMsg?: string
    id: number
    commodityCode: string
    commodityModel: string
    consultCommodityListId: number[]
    consultSkuCodeApplicationId: number
    deviceNum: string
    erpCommodityModel?: string
    series: string
    unit?: string
    unitModel: string
    applyQty: number
    brand: string
    purchaseCode: string // 采购编码（998编码）
    materialName: string // 物料名称
}
export type TSkuDetail = {
    createdByName?: string
    createdTime?: number
    salesCompany?: string
    code: string
    id: number
    commercialToolCommodityListVOList: TProductColumns[]
    secondCommodityListVOList: TProductColumns[]
    consultCode: string //咨询单号 
    consultItemId: number //咨询单条目id
    consultType: number //成品码咨询单类型
    status: number
    participationMode?: number
    industryCategory?: string
}
export type TPermissionKey = {
    editableFieldTags: string[]
    invisibleFieldTags: string[]
    uneditableFieldTags: string[]
    visibleFieldTags: string[]
}