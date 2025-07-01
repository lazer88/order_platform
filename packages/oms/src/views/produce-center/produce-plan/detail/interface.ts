type MainData = {
    productionBatch: string  //生产批次
    deliveryTime: string // 交货时间
    developmentStatus: number // 开发状态
    issuanceStatus: number //
    orderLevel: number
    orderProductionTaskId: number // 生产任务id
    id: number //生产任务单明细ID
    productionNum: number //生产数量
    statusActionList: string[]
}
export type { MainData }