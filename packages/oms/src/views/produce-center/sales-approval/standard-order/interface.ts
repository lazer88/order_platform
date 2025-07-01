type State = {
    loading: boolean
    data: []
    total: number
    pagination: Pagination
}
interface Pagination {
    page: number
    size: number
}
interface TFormData {
    code: string
    opptyProjectCode: string
    consultType: string
    createdTime: [string, string]
    categoryIds: number[][]
    model: string
    status: string
    isDisplayHandled?: boolean
}
interface HistoryState {
    formData: Partial<TFormData>
    pagination: Pagination
    params: object
    tab: any
    tabKey: string
    id?: number
}
interface Columns {
    id: number
    orderCode: string
    commodityModel: string
    commodityCode: string
    commodityTotalQty: number // 订单数量
    stockTotalQty: number // 库存数量
    notShippedOrderQty: number // 未发订单
    scheduledRemainingQty: number // 已排未完
    waitProcessQty: number // 待处理库存
    outOfStock: number // 缺货
    orderAcceptedDate: number //接单日期
    deliveryDate: number //发货日期
    projectName: string
    productionCode: string
    productionScheduleStatus: number //排产状态
    machineType: number
    productionBatch: string //生产批次
    productionNum: string // 生产数量
    productionType: number // 生产类型
    orderLevel: string //
    deliveryTime: number // 交货日期
    notes: string
    productionScheduleType: number
    statusActionList: string[]
}
export type { State, Pagination, TFormData, HistoryState, Columns }