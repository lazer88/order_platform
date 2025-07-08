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
    tab: Record<string, {
        formData: Partial<TFormData>
        pagination: Pagination
        params: object
    }>
    tabKey: string
    id?: number
}
interface ProduceTaskColumns {
    orderProductionTaskId: number
    id: number
    commodityModel: string
    commodityCode: string
    productionCode: string //生产用编码
    productionNum: string // 生产数量
    productionBatch: string //生产批次
    orderLevel: string // 订单等级
    deliveryTime: string // 交货日期
    orderType: number
    productionType: number // 生产类型
    developmentStatus: number //开发状态
    issuanceStatus: number //下达状态
    orderCode: number //订单编号
    taskIssuanceTime: number //下达任务日期
    orderTime: number // 接单日期
    actionList: string[]
    planTimeRequire: boolean
}
export type { State, Pagination, TFormData, HistoryState, ProduceTaskColumns }