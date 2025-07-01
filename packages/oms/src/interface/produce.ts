export interface IBatchEditProduceInfoListItem {
  commodityId: number
  deliveryPeriod: number
  productionBaseList: any[]
}

export interface IBatchEditProduceParams {
  editProductionInfoList: IBatchEditProduceInfoListItem[]
  operationType: string
}
