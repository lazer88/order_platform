export interface IApprovalView {
    businessKey?: string
    open: boolean
    processInstanceId?: string
    onUpdated: () => void
    VIEW_TEXT?: string
    onClose: () => void
    innerProcessInstanceId?: string
    todoTasks?: any
}