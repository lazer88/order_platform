import { IBasicCommodityItem } from "../../../interface"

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