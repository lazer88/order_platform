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
interface MaterialColumns {
    orderProductionTaskId: number
    commodityModel: string
    orderCode: number //订单编号
    machineType: number // 单机/整机
    termAllTime: string //物料齐套日期（预计）
    actionList: string[]
}
export type { State, Pagination, TFormData, HistoryState, MaterialColumns }