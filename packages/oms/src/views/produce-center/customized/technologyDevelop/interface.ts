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
    commodityModel: string
    orderCode: number //订单编号
    specialInquiryNumber: string //咨询单号
    machineType: number // 单机/整机
    estimatedPictureTextCompletionDate: string //图文完工日期（预计）
    estimatedLongTermMaterialCompletionDate: string // 长线物料完工（预计）
    actionList: string[]
}
export type { State, Pagination, TFormData, HistoryState, ProduceTaskColumns }