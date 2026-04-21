import { IResponseData } from '@/interface/api'
import { ColumnsType } from '@shared/deps/antd'

export interface File {
    failKey: string
    failNum: number
    successDataKey: string
    successNum: number
    totalNum: number
    id?: number
}

export interface IProps {
    visible: boolean
    width?: number
    hasTip?: boolean
    hasDangerTxt?: boolean
    dangerTxt?: string
    title: string
    textData?: TextData
    template?: TemplateInfo
    getFinalResult?: (data: object) => Promise<IResponseData<any>>
    getSuccessData?: (data: any) => void//获取成功数据 此时不显示最后一步
    handleFile: (data: object) => Promise<IResponseData<any>>
    downloadFailedFile: (data: object) => Promise<IResponseData<any>>
    downloadResultFailedFileName?: string //导入结果失败数据文件重命名
    downloadResultFailedFile?: (data: object) => Promise<IResponseData<any>> //导入结果失败数据文件下载
    uploadConfig: UploadConfig
    onClose: Function
    columns?: ColumnsType<FailList>
    resultOrder?: object // 导入结果列表排序
    // 兼容咨询单物料导入添加字段
    maxSize?: number                 // 单个文件不能超过xx条记录
    downloadFailedFileName?: string    // 下载失败文件重命名
    dbCheckConfig?: { // 数据复核配置，在步骤2显示
        columns: ColumnsType<any>
        url: (data: object) => Promise<IResponseData<any>>
    }
    progressConfig?: { // 展示导入进度，支持终止
        getImportProgress?: (data: object) => Promise<IResponseData<any>> //获取导入进度
        stopImport?: (data: any) => void//终止导入
    }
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
    importFile: (data: object) => Promise<IResponseData<any>>
}

export interface FailList {
    number: number
    orderDeliveryInfoCode: number
    commodityCode: string
    errorMessage?: string
    importStatus?: number
}

export interface ImportNum {
    importingNum: number
    successNum: number
    failNum: number
    isFinish: boolean
}
