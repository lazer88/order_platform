import { CommodityItem } from "../interface"

//  基准价商品明细
export interface IBasicCommodityItem {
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
    purchasePrice?: string  //  二类基准价格表的采购单价
    commodityId?: number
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



//  基准价调整
export interface IBasicAdjustTableItem {
    id?: number
    key: string
    type: number
    model: string
    code: string
    beforeValue: string
    price: string
    afterValue: string
    relationId: number
    initPrice?: number
    initNum?: number
    productionCodeId: number
    productionCode: string
    purchasePrice: string
    categoryPathName?: string
    commodityId: number
    businessId?: number
    /** 价格可见 */
    isPriceVisible?: number
    /** 可用于直接下单 */
    directOrder?: number
    /** 价格系数 */
    coefficient?: number,
    category: string,
    categoryId: number
    rebateNum?: number
    rebateUnitPrice?: number
    infoId?: number
    standardPrice?: number
}

// 商品调整类型
export enum COMMODITY_ADJUST_ENUM {
    /** 修改商品 */
    EDIT = 'EDIT',
    /** 删除商品 */
    DELETE = 'DELETE',
}

export interface ISetPriceData {
    /** 价格可见 */
    isPriceVisible?: number
    /** 可用于直接下单 */
    directOrder?: number
    /** 价格系数 */
    coefficient?: number,
    commodityId: number,
    key: string
    category: string
    productionCode: string
    code: string
    model: string
    categoryId: number
    productionCodeId: number
    relationId?: number,
    id?: number
}

export type ISearchState = {
    name?: string
}

export interface ICustomerData {
    name: string
    id: number
    channelOutletsId: number,
    channelOutletsName: string
    priceConfigList: ISetPriceData[]
    isPriceVisible: number
    directOrder: number
    coefficient: number
}

// 批量设置方式
export enum CUSTOMER_BATCH_SET_ENUM {
    /** 批量设置 */
    BATCH = 'BATCH',
    /** 全量设置 */
    ALL = 'ALL',
}