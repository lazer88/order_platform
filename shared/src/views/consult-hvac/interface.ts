export interface IHVACParam {
    codeAllLike: string
    projectCodeLike: string
    projectCategory: number
    projectNameLike: string
    designType: number
    status: number
    createdTime: number[]
    applicationTime: number[]
    updatedTime: number[]
}
interface itemPageVO {
    code: string
    consultHvacDesignId: number
    designType: number
    id: number
    projectCategory: number
    saleEvaluationStatus: number
    /** 服务评价字段（saleEvaluationStatus=2 时返回） */
    replyTimeliness?: number
    technicianAttitude?: number
    meetProjectRequirement?: number
    unsatisfiedReason?: string
}
interface todoTask {
    assignee: number
    assigneeName: string
    taskId: string
    taskName:string
}
export interface IHVACTableItem {
    applicationTime: string
    code: string
    createdBy: number
    createdByName: string
    createdTime: string
    id: number
    itemCode: string
    itemId: number
    itemPageVOList: itemPageVO[]
    opptyProjectId: number
    participationMode: number
    processInstanceId: string
    projectCode: string
    projectName: string
    projectProgress: number
    projectStatus: number
    rootOrgId: number
    rootOrgName: string
    status: number
    todoTaskNodeName: string
    statusActionList: string[]
    taskId: string
    todoTasks: todoTask[]
}