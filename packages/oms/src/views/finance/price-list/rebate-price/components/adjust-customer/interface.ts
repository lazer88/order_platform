import { IBasicCommodityItem } from "../../interface"

export interface IAdjustCustomerData {
    name: string
    id: number
    channelOutletsId: number,
    channelOutletsName: string
    priceConfigList: ISetPriceData[]
    priceVisibilityStatus: number
    directOrderStatus: number
    coefficientStatus: number
    relationId: number
    type: number
    key_id: number
    businessId?: number
    
}

export interface ISetPriceData {
    /** 价格可见 */
    isPriceVisible?: number
    /** 可用于直接下单 */
    directOrder?: number
    /** 价格系数 */
    coefficient?: number,
    commodityId: number,
    category: string
    productionCode: string
    code: string
    model: string
    categoryId: number
    productionCodeId: number
    relationId?: number
    id?: number
    key: string

}

export enum COMMODITY_PRICE_DISPLAY {
    ALL_SET_TRUE = '全部商品=是',
    EXIST_IS_NO = '存在商品=否'
}

export enum COEFFICIENT_DISPLAY {
    ALL_SET_TRUE = '全部商品=1.00',
    EXIST_IS_NO = '存在商品!=1.00'
}
