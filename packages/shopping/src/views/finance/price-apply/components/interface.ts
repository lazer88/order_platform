
// 价格申请 PA
interface PAItem {
	orderCode: string
	commodityTotalQty: number
	numConfig: number
	customization: boolean
	isCustomize: boolean
	policyPriceName: string
	key: string
	commodityId: number
	applicationQuantity: number
	applicationUnitPrice: number
	approvedUnitPrice: number
	price: number
	standardPrice: number
	approvedQuantity: number
	totalApproved: number
	totalPrice: number
	productLineValue: number
	commodityModel: string
	commodityCode: string
	isCustomizable: boolean
	code: string
	approvedConsignorUnitPrice: number
	consignorUnitPrice: number
	executorUnitPrice: number
	usedQty: number
	id: number
	adjustPrice: number | string
	estimatedStandardPrice: number
	estimatedPrice: number
	estimatedConsignorUnitPrice: number
	contractUnitPrice: number
	productionCodeId: number
	declarationType?: number
	resourceCategory?: number
	status?: number
	consultOrderPriceItemCode?: number
	consultOrderPriceId?: number
	factoryPrice: number
	estimateFactoryPrice: number
	formalFactoryPrice: number
	purchasePrice: number
	formalPurchasePrice: number
	estimatePurchasePrice: number
	consultId: number
	consultCode: string
	commodityModelErr?: string
	orderInfoId?: number
	orderId?: number
	priceType?: string,
	similarModel: string,
	similarCode: string,
	failReason?: string,
	fixedUnitPrice?: number
	orderLineId?: number
	initialPurchasePrice?: number
	policyPrice?: number
	usedQtys?: number
	forecastCode?: string
	forecastName?: string
	productionScheduleCode?: string
	productionCode?: string
	relConsultItemCode?: string
	commodityClassification?: number
}
export type { PAItem }
interface FailData {
	title: string
	msg?: string
	warningMsg?: string
	descriptionTitle?: string
	cancelButtonProps?: { value?: string, show: boolean }
	okButtonProps?: { value?: string, show: boolean }
	delButtonProps?: { value?: string, show: boolean }
	type?: string
	table?: { [key: string]: string | number }[]
	tableContent?: JSX.Element
	Successes?: number
	Failures?: number
}

interface modalDataType {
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
interface TabColumnsProps {
	sceneType?: number
	status?: number
	state?: { type: string }
	changeValues?: Function
	inputOnBlur?: Function
	dict?: Record<string, any>
	detail?: {
		nature: number
		sceneType: number
		status: number
		approvalPass: boolean
		consignorChannelOutletsId: number
		receiverCompanyId: number
		executiveSubject: number
		executiveSubjectSource: number
		naturePriceApplicationId: number
	}
	todoTask?: todoTaskType
	getWidth?: boolean
	rowSelect?: Item[]
	outletsList?: Record<string | number, unknown>
	projectDetailState?: { executiveSubjectChannelOutletsId?: string | number }
	setOperateRowId?: Function
	setModalData?: Function
	setCheckState?: Function
	setSelectModal?: Function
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
	priceCode?: string
	projectCode?: string
	projectName?: string
	projectId?: number
}
export interface Item {
	estimatedStandardPrice: number
	commodityId: number
	applicationQuantity: number
	applicationUnitPrice: number
	approvedUnitPrice: number
	price: number
	standardPrice: number
	approvedQuantity: number
	totalApproved: number
	totalPrice: number
	productLineValue: number
	commodityModel: string
	commodityCode: string
	isCustomizable: string
	orderCode: string
	approvedConsignorUnitPrice: number
	consignorUnitPrice: number
	executorUnitPrice: number
	usedQty: number
	id: number
	key: string
	adjustPrice: number
	estimatedPrice: number
	estimatedConsignorUnitPrice: number
	contractPrice: number
	customization: boolean
	isCustomize: boolean
	productionCodeId: number
}
export interface taskParamsType {
	validityDuration: string
	priceLists:
	| {
		id: string
		adjustPrice: string
	}[]
	| []
}

export interface todoTaskType {
	processInstanceId?: string
	taskId?: string
	taskName?: string
	taskKey?: string
	visibleFieldTags?: string[]
	invisibleFieldTags?: string[]
	uneditableFieldTags?: string[]
	editableFieldTags?: string[]
	// formKey: string
}

export interface props {
	dict?: any
	productType: number
	rowSelect: Item[]
	setRowSelect: Function
	status?: number
	form?: any
	querySelect: { showQuery: boolean; rowList: Item[]; reset?: boolean }
	setQuerySelect: Function
	detail?: any
	todoTask?: todoTaskType
}

export interface TabColumnsType {
	title: string,
	dataIndex: string,
	align?: 'right' | undefined,
	total?: boolean,
	width: string,
	render?: Function,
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
export interface extensionModalType {
	showBtn: boolean,
	visible: boolean,
	priceIdList: React.Key[]
}

export interface ModalData {
	visible: boolean
	operateType: string
	num?: number
	commodityId: number | number[]
	failData?: any
	delOperate?: Function
	title?: string
	data?: any
	type?: string,
	loading?: boolean
}

export type { FailData, modalDataType, TabColumnsProps }


// 文件上传 PAUM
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
interface PAUMIProps {
	visible: boolean
	title: string
	hasTip?: boolean
	stepsTitle: string[]
	uploadConfig?: PAUMconfigType
	onClose: Function
	onSuccess: Function
	confirmUpload: Function
	getWrongData?: Function
	dict: any
	receiverCompanyName?: any
}
interface PAUMfailState {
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

interface PAUMstates {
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
export interface excelRoundType {
	selectValue: string | undefined
	roundValue: string | undefined
	roundType: number | undefined
	roundSelectType: number | undefined
	roundNumber: number | undefined
}

interface selectModalType {
	visible: boolean
	type: number | string
	id: number
	productionCodeId: number
	key: string
	commodityKeyList?: { [key: string]: number | string }[]
	keyList?: string[]

}

interface orderCommodityModalType {
	id: number,
	visible: boolean,
	loading: boolean
}
interface modalType {
	loading: boolean,
	chooseVisible: boolean
	selectModal: selectModalType
	orderCommodityModal: orderCommodityModalType
	operateModal: modalDataType
	selectForecastModal: {
		id: number,
		visible: boolean,
		commodityKeyList: any[]
	}
}
interface querySelectType {
	showQuery: boolean,
	rowList: PAItem[],
	params?: Record<string, string>
}

interface chosenDataType {
	label: string,
	value: number,
	correspondingBusinessDeptName: string,
	correspondingBusinessDept: number
}

interface statusDataType {
	supplier: number,
	productType: string,
	sceneType: number,
	querySelect: querySelectType
	chosenData: chosenDataType
}


interface conditionDataSourceType {
	id: string,
	termType: string | undefined
	ratio: string | undefined
	settlementMethod: string | undefined
}
interface conditionType {
	conditionDataSource: conditionDataSourceType[]
	termOptions: { value: string, disabled: boolean }[]
	termSelect: Record<string, string>
	setTlementOptions: []
}

export type {
	PAUMIProps,
	PAUMfailState,
	PAUMstates,
	statusDataType,
	querySelectType,
	chosenDataType,
	modalType,
	selectModalType,
	orderCommodityModalType,
	conditionDataSourceType,
	conditionType,
}
