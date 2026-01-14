type Columns = {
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