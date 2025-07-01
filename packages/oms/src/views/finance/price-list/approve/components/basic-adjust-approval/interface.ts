export interface IAdjustRecordTable {
    type: number
    commodityModel: string
    content: string | null
    commodityCode: string
    beforeValue: string
    afterValue: string
    isOrigin?: boolean
    children?: IAdjustRecordTable[]
    id: number
}

export interface IAdjustCoefficientTable {
    regionCodeList: number[]
    coefficient: number
}

export interface IAdjustCustomerTable {
    channelOutletsName: string
    id: number
    type: number
    priceConfigList: IPriceConfigList[]
    adjustDetailId: number
    channelOutletsId: number
}

export interface IAddCommodityCustomerTable {
    channelOutletsName: string
    id: number
    priceConfigList: IPriceConfigList[]
    adjustDetailId: number
    channelOutletsId: number
}

export interface IPriceConfigList {
    category: string
    categoryId: number
    commodityId: number
    customerPrice: string
    model: string
    code: string
    productionCode: string
    price: string
    purchasePrice: string
    directOrder: 1 | 0
    isPriceVisible: 1 | 0
    coefficient: 1 | 0
    productionCodeId: number
}

export interface IAdjustTime {
    beforeEndTime: string
    afterEndTime: string
}