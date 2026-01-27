type Columns = {
    consultProcessInstanceIdList?: any
    processInstanceIdList?: any
    consultInnerProcessInstanceId?: string | undefined
    consultProcessInstanceId?: any
    consultId: number
    consultType: number | undefined
    status: number
    processInstanceId: any
    consultProjectId: any
    id: number
    enterSkuStageTime: number
    createdTime?: number
    statusActionList: string[]
    todoTasks?: {
        assignee: number | undefined
        assigneeName: string
        processInstanceId: string
        taskId: string
    }[]
}
export type { Columns }