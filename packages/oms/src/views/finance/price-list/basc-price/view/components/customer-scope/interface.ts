export interface ICustomerSearchState {
    channelOutletsName?: string
}

export interface ICustomerScopeData {
    channelOutletsName: string
    id: number
}

export type IViewSearchState = {
    categoryIdList?: number[][]
    modelAllLike?: string
    codeAllLike?: string
    version?: string
    size: number
    page: number
}

export interface IViewCustomerData {
    categoryId: number
    category: string
    code: string
    model: string
    coefficient: 1 | 0
    coefficientModifyFlag?: 1 | 0 | null
    directOrder: 1 | 0
    directOrderModifyFlag?: 1 | 0 | null
    isPriceVisible: 1 | 0
    isPriceVisibleModifyFlag?: 1 | 0 | null
    productionCode: string
    productionCodeId: number
}

