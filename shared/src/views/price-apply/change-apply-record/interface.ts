export interface RowListType {
    key: string
    // 查询
    id: number
    updateType: string,
    indexToRender: string | number,
    showCheckbox: boolean,
    // table
    model: string,
    code: string
    commodityModel: string
    commodityCode: string
    consultOrderPriceItemId: number
    consultOrderPriceItemCode: string
    costCalculationType: string
    custom: boolean
    isCustomization: boolean // 定制
    haveCustomRequired: boolean // 定制
    alreadyOrderQuantity: number // 已下单数量
    productionCodeId: number // 生产用编码
    commodityId: number // 商品ID
    deviceName: string,
    consultCode: string
    consultationCode: string
    consultOrderDeliveryItemCode: string
    consultId: string
    consultOrderPriceId: number
    consultOrderDeliveryId: number
    systemCode: string // 系统编码
    taxRate: string // 税率
    num: number // 变更数量
    orderedQuantity: number // 已下单数量
    unitPrice: number // 变更单价
    consigneeUnitPrice: number // 提货方单价
    executorUnitPrice: number // 执行方单价
    similarModel: string // 相近机型型号
    similarCode: string // 相近机型编码
    commodityClassification: number // 业务分类 === 2 => 二类
    changeType: number // 变更申请状态
    standardPrice: number // 基准价
    adjustUnitPrice: number // 调整单价
    adjustConsigneeUnitPrice: number // 调整提货方单价

}

// export type RowListType = RowList[]
export interface constColumnsType {
    type: string,
    state: { type: string },
    pathname: string
    dict: Record<string, any>,
    detail: any,
    rowSelect: RowListType[],
    approvalConfig: Record<string, any>,
    setDelId: Function,
    setDelClassIIId: Function,
    setModalData: Function,
    setChooseVisible: Function,
    navigateToView?: Function,

}

export interface TotalType {
    key: string,
    indexToRender: string | number;
    showCheckbox: boolean;
    originApprovedQuantity: number;
    alreadyOrderQuantity: number;
    totalOriginApprovedUnitPrice: number;
    totalOriginApprovedConsigneeUnitPrice: number;
    totalOriginExecutorUnitPrice: number;
    num: number;
    totalPrice: number;
    changePointStandardPrice: number;
    changePointPurchasePrice: number;
    changePointFactoryPrice: number;
    consigneePointStandardPrice: number;
    consigneePointPurchasePrice: number;
    consigneePointFactoryPrice: number;
    totalExecutorUnitPrice: number;
    approvedQuantity: number;
    totalApprovedUnitPrice: number;
    totalApprovedConsigneeUnitPrice: number;
}

export interface FileType {
    name: string
    id: string
    src: string
}


export interface TableTypeRow {
    update: boolean,
    rowListsDefault: RowListType[],
    rowListsClassII: RowListType[],
    rowListsTools: RowListType[],
    rowListsAuxiliary: RowListType[],
    rowListsSpareParts: RowListType[],
    changeDefaultDel: RowListType[],
    changeClassIIDel: RowListType[],
    changeToolsDel: RowListType[],
    changeAuxiliaryDel: RowListType[],
    changeSparePartsDel: RowListType[],
}