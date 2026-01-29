export interface ITableItem {
    applicantId: number
    applicantName: string
    applicantType: number
    applicationTime: string
    changeApplyId: number
    changeApplyProcessInstanceName: string
    changeApplyStatus: number
    changeApplyVersion: string
    code: string
    createdTime: string
    endTime: string
    extendTimes: number
    extensionApplicationStatus: number
    id: number
    isExtendable: number
    isFinished: number
    forecastQuotationId?:number
    isSpecialApproval: number
    ownerId: number
    ownerName: string
    ownerOrgId: number
    ownerOrgName: string
    priceCode: string
    processInstanceId: string
    processInstanceName: string
    productLineValue: number
    projectCode: string
    projectName: string
    sceneType: number
    startTime: string
    status: number
    statusActionList: string[]
    taskId: number
    actionList: string[]
}

export interface IDelayTableItem {
    actionList: string[]
    applicantId: number
    applicantName: string
    applicationReason: string
    applicationTime: string
    approvedDate: string
    code: string
    contractFileVO: {
        classification: number
        id: number
        name: string
        ossUrl: string
        size: number
        source: number
        sourceId: number
        type: number
    },
    contractId: number
    contractName: string
    endTimeAfterExtension: string
    endTimeBeforeExtension: string
    extendTimes: number
    extensionDate: string
    extensionDays: number
    extensionMode: number
    forecastQuotationApplicantName: string
    forecastQuotationId: number
    id: number
    priceCode: string
    processInstanceId: string
    processInstanceName: string
    projectCode: string
    projectName: string
    sceneType: number
    status: number
    strategicProjectCode: string
    strategicProjectName: string
    supplementaryContractOption: number
    taskId: string
}