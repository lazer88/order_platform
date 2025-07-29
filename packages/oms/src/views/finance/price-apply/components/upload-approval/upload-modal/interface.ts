export type importType = 'prices' | 'extension' | 'approval' | 'disableOrder' | 'enableOrder' | 'extensionSetting'

export interface IProps {
    visible: boolean
    hasTip?: boolean
    stepsTitle: string[]
    uploadConfig: UploadConfig
    onClose: Function
    getWrongData?: Function
    importConfig?: importConfigType
}
export interface importConfigType {
    type: importType
    show?: boolean
    btnName?: string
    modalTitle?: string
    fileTitle?: string
    priceId?: string
    danger?: boolean
    change?: Function
}
export interface UploadConfig {
    accept: string
    postName: string
    max: number
}
export interface List {
    tableList: ResultList[]
    tableData: ResultList[]
}

export interface ResultList {
    code: string
    priceCode: string
    importStatus: number
    failReason?: string
}

export interface File {
    failKey: string
    failNum: number
    successDataKey: string
    successNum: number
    totalNum: number
    id?: number
    failReason?: string
}
export interface ImportNum {
    importingNum: number
    successNum: number
    failNum: number
    isFinish: boolean
}

export interface ParamsObject {
    prices: number | undefined
    extension: string | undefined
    approval: string | undefined
    disableOrder: {
        successDataKey: string | undefined
    };
}