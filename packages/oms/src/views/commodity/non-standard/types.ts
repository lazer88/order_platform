
interface AdjustInfo {
    createdByName: string
    createdTime: string
    detailList: {
        item: NonStandardJustifyDetailItem
        modifyOldDataDetailVO: {
            deliveryPeriod: number
            instruction: string
            modifyOldDataDetailVO: any
            name: string
            nonstandardPointAdjustId: number
            note: string
            type: number
        }
        id: number
        type: number
    }[]
    id: 0
    status: 0
}


export type NonStandardDetail = {
    adjustInfoList: AdjustInfo[];
    categoryList: {
        id: number
        name: string
        pathIdList: []
        pathName: string
    }[];
    id: number
    isUserCustomization: number
    itemList: {
        deliveryPeriod: number
        id: number
        instruction: string
        name: string
        note: string
    }[];
    status: number
}
export interface NonStandardItem {
    name?: string
    instruction?: string
    note?: string
    id: React.Key
    deliveryPeriod?: number
}

export interface NonStandardJustifyItem extends NonStandardItem{
    type: number | string
}

export interface NonStandardJustifyDetailItem extends NonStandardItem {
    detailChildren: NonStandardJustifyDetailItem[]
    item: any
}
export interface NewNonStandardJustifyItem {
    type: number | string
    id: number
    item: NonStandardItem
}
