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
    orderNumber: number
    orderAcceptedDate: number //接单日期
    deliveryDate: number //发货日期
    projectName: string
    productionCode: string
    productionScheduleStatus: number //排产状态
    machineType: string
    productionBatch: string //生产批次
    productionNum: string // 生产数量
    produceType: number // 生产类型
    orderLevel: string //
    deliveryTime: number // 交货日期
    notes: string
    productionScheduleType: number
    statusActionList: string[]
}
export type { State, Pagination, TFormData, HistoryState, Columns }