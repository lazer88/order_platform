export interface excelRoundType {
    selectValue: string | undefined
    roundValue: string | undefined
    roundType: number | undefined
    roundSelectType: number | undefined
    roundNumber: number | undefined
}

export interface FailData {
    title: string
    msg?: string
    warningMsg?: string
    descriptionTitle?: string
    cancelButtonProps?: { value?: string, show: boolean }
    okButtonProps?: { value?: string, show: boolean }
    type?: string
    table?: { [key: string]: string | number }[]
    tableContent?: JSX.Element
    Successes?: number
    Failures?: number
}

export interface modalDataType {
    visible: boolean
    operateType: string
    num?: number
    id: number
    type?: string
    width?: number
    failData?: FailData
    delOperate?: Function
    loading?: boolean
}

export interface DataType {
    advanceDeliveryApplicationId: number
    id: number
    code: string | number
    totalAmount?: string | number | null
    orderType: string | number
    orderStatus: string | number
    customerName?: string
    createdName?: string
    createdTime: string
    processInstanceId?: string
    taskId?: string
    permisson?: boolean
    statusActionList?: string[]
    noPriceAvailable: boolean
    endTime?: string
    processInstanceName: string
    applicationTime: string
    startTime: string
    status: number
    nature: number
    naturePriceApplicationId: number
    applicantName: string
    sceneType?: number
    extensionDescription?: string
    extensionId?: number
    extendTimes?: number
    extensionApplicationStatus?: number
}

export interface drawerStateType {
    sceneType?: number
    type: string
    open: boolean
    loading: boolean
    submitLoading: boolean
    record?: DataType
    id: number
    time?: string
}

interface PAUMconfigType {
    label?: string
    accept?: string
    max?: number
    maxFileSize?: number
    remarks?: string
    filelist?: {
        name: string
        size: number
    }[]
    style?: 'inline' | 'block'
    uploadUrl?: any
    postName?: string
    outletsId?: string
    productType?: string | number
    sceneType?: number
    productLineValue?: number
    detail?: Record<string, string>
}

export interface PAUMIProps {
    visible: boolean
    title: string
    id?: number
    hasTip?: boolean
    stepsTitle: string[]
    uploadConfig?: PAUMconfigType
    onClose: Function
    onSuccess: Function
    confirmUpload: Function
    getWrongData?: Function
    dict: any
    receiverCompanyName?: any
    operationType?: number
}
export interface PAUMfailState {
    failKey: string
    failFileUrl?: string
    failFileName?: string
    failNum: number
    successDataKey: string
    successNum: number
    totalNum: number
    error?: string
    unableImportInfo?: string
}

export interface PAUMstates {
    key: number
    data: any
    loading: boolean
    maxFileSize: number
    file?: any
    list: {
        name: string
        size: number
    }[]
}

export interface todoTaskType {
    processInstanceId?: string
    taskId?: string
    taskName?: string
    taskKey?: string
    invisibleFieldTags?: string[]
    uneditableFieldTags?: string[]
    visibleFieldTags?: string[]
    editableFieldTags?: string[]
    visibleFieldTagsMap?: Record<string, boolean>
    editableFieldTagsMap?: Record<string, boolean>
    // formKey: string
}

export interface PriceListType {
    id: number;
    key: string;
    propertyPairVOList: { propertyName: string, value: string }[];
    displayName: string;
    inquiryItemCode: string;
    inquiryId: number;
    isCustomizable: boolean;
    approvedUnitPrice: number;
    approvedQuantity: number;
    approvedConsignorUnitPrice: number;
    usedQuantity: number;
    applicationUnitPrice: number;
    applicationQuantity: number;
    standardPrice: string;
    consignorUnitPrice: number;
    executorUnitPrice: number;
    contractUnitPrice: number;
    commodityModel: string;
    commodityCode: string;
    adjustPrice: number;
    fixedUnitPrice: number;
    declarationType?: string;
    resourceCategory?: string;
    similarModel?: string;
    similarCode?: string;
    inquiryType?: number;
}
export interface PriceListProps {
    state?: any
    dict: any
    detail?: any
    rowSelect?: PriceListType[]
    setCheckState?: ({ open, data }: { open: boolean, data: { id: number, consultType: number } }) => void
    querySelect?: { showQuery: boolean, rowList: PriceListType[] }
    loading?: boolean
    setQuerySelect?: ({ showQuery, rowList }: { showQuery: boolean, rowList: PriceListType[] }) => void
    todoTask?: Partial<todoTaskType>
    toNavigate?: ({ id, type }: { id: number, type: number }) => void

}
