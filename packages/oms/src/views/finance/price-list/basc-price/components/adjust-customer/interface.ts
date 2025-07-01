import { IBasicCommodityItem } from "../../interface"

export interface IAdjustCustomerData {
    name: string
    id: number
    channelOutletsId: number,
    channelOutletsName: string
    priceConfigList: ISetPriceData[]
    isPriceVisible: number
    directOrder: number
    coefficient: number
    relationId: number
    type: number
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