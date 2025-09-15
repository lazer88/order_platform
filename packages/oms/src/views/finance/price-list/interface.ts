
//  列表内容
interface ITableItem {
    id: number
    type: string
    name: string
    status: string
    beginTime: number | string
    endTime: number | string
    responsiblePersonName: string
    updatedByName: string
    updateTime: number | string
    statusActionList: string[]
    processInstanceName: string
    processInstanceId: number
    adjustProcessInstanceName: string
    businessClassification: number
    productLineValue: number
    customerScopeConfig: number
}


//  头部表单
interface IHeaderState {
    nameAllLike?: string
    statusList?: string
    startTime?: string[]
    endTime?: string[]
    responsiblePersonNameAllLike?: string
    updateTime?: string[]
    size: number
    page: number
    adjustStatusList?: string[]
}

//  二次确认弹窗
interface IConfirmModalData {
    visible: boolean
    operateType: string
    failData?: { type: string; context: string }
    id: number | number[]
    num?: number
    onConfirm?: (obj?: any) => void
    description?: string | JSX.Element
}

//  失败弹窗
interface IFailModalData {
    visible: boolean
    title: string
    tipTitle: string
    tipContext: string
    warnMsg: string
    failList: any
    type: 'commodity' | 'customer'
}

//  商品明细
interface CommodityItem {
    applicationDimension: number
    id: number
    brand: string
    category: string
    code: string
    model: string
    unit: string
    productPrice?: number
    categoryId: number
    price?: number | string
    relationId?: number
    specificationList: ISspecificationItem[]
    productionCodeId?: number
    productionCode?: string
    key: string //  唯一标识，商品id+生产用编码id
    specifiedPoint?: number
    specifiedUnitPrice?: number
    sign?: number  //  正负标识
    standardPrice?: number
    policyNum?: string   //  政策数量
    policyPoint?: string //  政策点位
    rebateUnitPrice?: string //  返利单价
    rebateNum?: string //  返利数量
}

//  商品规格集合	
interface ISspecificationItem {
    commodityId: number
    commodityPropertyPairList: { name: string; value: string }[]
    displayName: string
    productionCode: string
    productionCodeId: number
    standardPrice: number
}

//  导入价格表后信息
interface IImportInfo {
    totalNum: number
    successNum: number
    failNum: number
    failKey: string
    successDataKey: string
    current: number
}

//  导入价格表弹窗接口
interface IWholeData extends IImportInfo {
    productLineValue: number
    file: []
    specifyType: string
}

// 客户调整类型
export enum CUSTOMER_ADJUST_ENUM {
    /** 新增客户 */
    ADD = 'ADD',
    /** 修改客户 */
    EDIT = 'EDIT',
    /** 删除客户 */
    DELETE = 'DELETE',
}

export type { IImportInfo, IWholeData, ITableItem, IHeaderState, IConfirmModalData, IFailModalData, CommodityItem, ISspecificationItem }