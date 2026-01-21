type Columns = {
    status: number
    processInstanceId: any
    consultProjectId: any
    id: number
    enterSkuStageTime: number
    createdTime: number
    statusActionList: string[]
    todoTasks?: {
        assignee: number | undefined
        assigneeName: string
        processInstanceId: string
        taskId: string
    }[]
}
export type { Columns }