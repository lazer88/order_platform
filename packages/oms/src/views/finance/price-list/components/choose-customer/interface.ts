


export interface ICustomerTable {
    id: number
    channelOutletsName: string
    channelOutletsId: number
    priceConfigList?: ISetPriceData[]
}

interface ISetPriceData {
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

export interface IHeaderState {
    channelOutletsNameAllLike?: string
    size: number
    page: number
}
