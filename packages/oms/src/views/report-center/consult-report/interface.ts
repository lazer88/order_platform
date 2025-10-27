
interface Pagination {
    page: number
    size: number
}

interface HistoryState {
    formData: Partial<Object>
    pagination: Pagination
    params: object
    tab: any
    tabKey: string
    id?: number
}

interface ItemType {
    id: number
    approvalPass: boolean // 审批通过
    approvedUnitPrice: number // 批复单价
    approvedQuantity: number // 批复数量
    usedQty: number // 已用数量
    applicationQuantity: number // 申请数量
    applicationUnitPrice: number // 申请单价
    applicationTime: number // 申请日期
    approvedDate: number // 批复日期
    endTime: number // 有效截止日期
    firstEnableTime: number // 首次启用日期
    sceneType: number // 场景类型
}


export type { Pagination,  HistoryState,  ItemType }