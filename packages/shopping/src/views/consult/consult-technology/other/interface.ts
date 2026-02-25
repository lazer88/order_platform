export type IOtherBaseData = {
    code: string
    applicationPerson?: string
    applicationTime?: string | number
    replyContent?: string
    file?: string
    categoryName?: string
    mode?: string
    technologyFile?: string
    technologyRequirement?: string
    applicationPersonPhone?: string     // 申请人联系电话
    itemCode?: string
}

export interface IOpptyData {
    oppCode?: string
    name?: string
    customerName?: string
    estimatedAmount?: string
    productRangeName?: string
    customerDemand?: string
    projectCode?: string
    participationMode?: number
    projectType?: number
    contractUnit?: string
    executiveSubject?: string
    executiveSubjectContactName?: string
    executiveSubjectContactNo?: string
    industryCategoryName?: string
    industrySegmentationName?: string
    projectUseName?: string
    projectProgress?: number
    engineeringDescription?: string
}

export interface IReplyList {
	id: number
	consultTechnologyId: number
	actionType: number
	processedBy: number
	processedByName: string
	processedByOrgPath: string
	description: string
	createdTime: number
	action: string
}

export interface ITodoTasks {
	assignee: number
	assigneeName: string
	formKey: string
	id: number
	processInstanceId: string
	taskId: string
	taskKey: string
	taskName: string
    actionType: number
}