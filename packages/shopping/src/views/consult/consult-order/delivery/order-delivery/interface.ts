import { FormInstance, FormRule } from '@shared/deps/antd'

export type TabState = {
    loading: boolean
    data: any[]
    total: number
}

export interface IFormConfigItem {
    widget: string
    label: string
    required?: boolean | ((value: any) => boolean)
    hidden?: boolean | ((value: any) => boolean)
    span?: number
    props?: Record<string, any>
    key: string
    spread?: boolean // 用于span 24的情况
    blockSpread?: boolean // 用于和前一个进行换行
    shouldUpdate?: {
        key: string | string[],
        updateOptions?: boolean
    }
    rules?: FormRule[]
    formProps?: Record<string, any>
}

export interface IListConfigItem {
    title: string
    configList: IListConfigListItem[]
}

export interface IListConfigListItem<T = any> {
    label: string
    key: string
    span?: number
    labelCol?: number
    wrapperCol?: number
    ellipsis?: boolean
    blockSpread?: boolean // 用于和前一个进行换行
    labelStyle?: React.CSSProperties
    render?: (data?: T) => JSX.Element | string | undefined
}

export interface IOrderDeliveryReplyRecordListItem {
    actionType: number
    consultOrderDeliveryId: number
    createdTime: string
    description: string
    id: number
    processedBy: number
    processedByName: string
    processedByOrgPath: string
}

export interface IOrderHistoryConsultListItem {
    categoryId: number
    code: string
    consultType: number
    createdTime: string
    id: number
    opptyProjectId: number
    categoryName: string
    consultOrderDeliveryItem?: number
    consultOrderDeliveryId?: number
}

export interface IDeliveryOrderSubmitFlatGoodsItem {
    code: string
    commodityId?: number
    model: string
    deliveryPeriod: number
    productType: number
    file?: string
    consultOrderDeliveryId: number // 咨询单id
    selectionNum?: number //二类选型单号
    num?: number // 数量
    consultType: number // 咨询类型
    commodityAttribute: number
    opptyProjectId: number
}