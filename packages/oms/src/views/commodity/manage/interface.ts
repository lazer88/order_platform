interface Item {
    brand: string
    category: string
    code: string
    id: number
    dataType?: number
    model: string
    status: number
    categoryPathName: string
    statusActionList: string[]
    unit: string
    updatedName?: string
    updatedTime?: number
    authorizationStatus?: number
    handleStatus?: number
    source?: number
    manualEntryStatus?: number
    manualEntryProcessInstanceName?: string
    manualEntryProcessInstanceId?: number
    manualEntryId?: number
    machineType?: number
    productionStateName: string
    autoEnableShelf?: number
}

interface Param {
    brandAllLike?: string
    codeAllLike?: string
    status?: number
    time?: string
    categoryIdList?: {}[]
    updatedTimeTo?: string
    updatedTimeFrom?: string
    page: number
    size: number
}
export type { Item, Param }