export interface ICoefficientTableData {
    priceId: number
    coefficient: number
    regionCodeList: number[]
}

export interface IHeaderState {
    categoryIdList?: number[][]
    model?: string
    code?: string
    size: number
    page: number
}

export interface ICustomerSearchState {
    channelOutletsName?: string
}

export interface ICustomerScopeData {
    channelOutletsName: string
    id: number
}