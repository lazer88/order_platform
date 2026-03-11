import { IResponseData } from '@/interface/api'
import { ColumnsType } from '@shared/deps/antd'

export interface File {
    failKey: string
    failNum: number
    successDataKey: string
    successNum: number
    totalNum: number
    id?: number
    basicInfoFailImportInfo?: string
}

export interface IProps {
    visible: boolean
    hasTip?: boolean
    warnMsg?: string
    title: string
    hasExcute?: boolean
    maxSize?: number
    textData?: TextData
    template: TemplateInfo
    getImportProgress?: (data: object) => Promise<IResponseData<any>> //获取导入进度
    stopImport?: (data: any) => void//终止导入
    getSuccessData?: (data: any) => void//获取成功数据 此时不显示最后一步
    handleFile: (data: object) => Promise<IResponseData<any>>
    downloadFailedFile: (data: object) => Promise<IResponseData<any>>
    uploadConfig: UploadConfig
    onClose: Function
    columns?: ColumnsType<FailList>
    downloadFailedFileName?: string   // 下载失败文件重命名
}

export interface TextData {
    labelText: string
    stepsTitle: string[]
}
export interface TemplateInfo {
    name?: string
    api?: Function
    url?: string
}
export interface UploadConfig {
    accept: string
    postName: string
    max: number
    extraPostObject?: object
    importFile: (data: object) => Promise<IResponseData<any>>
}

export interface FailList {
    number: number

    orderDeliveryInfoCode: number
    commodityCode: string
    errorMessage?: string
}

export interface ImportNum {
    importingNum: number
    successNum: number
    failNum: number
    isFinish: boolean
}
