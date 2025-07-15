type MainData = {
    orderCode: string
    developmentStatus: string
    orderAcceptedDate: string
    orderProductionTaskId: number
    orderType: number
    machineType: number
    productionBatchList: string[]
    statusActionList: string[]
}
type DetailInfo = {
    isBigMachineGroup?: number
    commodityModel?: string
    commodityCode?: string
    deliveryTime: number
    productionCode?: string
    commodityTotalQty: number
    longTermDevCycle: number
    graphicAndTextDevCycle: number
    longTermProcurementCycle: number
    compressorProcurementCycle: number
    shellProcurementCycle: number
    inverterProcurementCycle: number
    isCompressorStock: number
    compressorProductionDays: number
    wholeMachineProductionCycle: number
}
type StockInfo = {
    erpSellableStockQuantityTotal: number
    wareHouseVOList: {
        erpSellableStockQuantity: number
        warehouseCode: string
    }[]
}
type MatchingAndSingleStockInfo = {
    isEntiretyMachineWithSingleMachine: boolean
    matchingRelationVOList?: { num: number, singleCode: string, singleModel: string }[]
    singleErpSellableStockVOList: { singleCode: string, singleModel: string, wareHouseVOList: { erpSellableStockQuantity: number, warehouseCode: string }[] }[]
}
type TechnologyInfo = {
    isUserCustomization: boolean
    userCustomizationContent: string
    fileList: { fileName: string, id: number, orderInfoLineId: number }[]
    customizedItemList: { commodityNonstandardPointItemId: number, deliveryPeriod: number, detail: string, instruction: string, name: string, orderInfoLineId: number }[]
}
export type { MainData, DetailInfo, StockInfo, TechnologyInfo, MatchingAndSingleStockInfo }