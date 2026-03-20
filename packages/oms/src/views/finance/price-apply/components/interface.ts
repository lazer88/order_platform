import { ColumnsType } from '@shared/deps/antd'

interface FailData {
	type?: string
	width?: number
	title: string
	msg: string
	warningMsg?: string
	columnsType?: string
	table?: undefined | { [key: string]: string | number }[]
	descriptionTitle?: string
	cancelButtonProps?: { value?: string, show: boolean }
	okButtonProps?: { value?: string, show: boolean }
}

interface modalDataType {
	visible: boolean
	operateType: string
	num?: number
	id: number
	failData?: FailData
	delOperate?: Function
	loading?: boolean
}
interface TabColumnsProps {
	state: { type: string, tabKey: string },
	changeValues: Function,
	inputOnBlur: Function,
	changeStatus?: Function,
	toNavigate?: Function,
	dict?: Record<string, any>,
	detail?: {
		nature: number,
		sceneType: number,
		status: number,
		approvalPass: boolean,
		consignorChannelOutletsId: number,
		receiverCompanyId: number,
		executiveSubject: number,
		executiveSubjectSource: number,
		specialApproval?: boolean,
	},
	todoTask?: todoTaskType,
	getWidth?: boolean
	rowSelect?: Item[]
}

export interface DataType {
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
	actionList?: string[]
	endTimeBeforeExtension?: number
	estimateDeliveryTime?: number
	priceApplicationId?: number
	sceneType?: number
	extensionApplicationCount?: number
	extensionId?: number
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
	contractUnitPrice: number
	customization: boolean
	isCustomize: boolean
	commodityPolicyPercentage: number
	declarationType?: number
	resourceCategory?: number
	status?: number
	purchasePrice: number
	factoryPrice: number
	formalFactoryPrice: number
	estimateFactoryPrice: number
	formalPurchasePrice: number
	estimatePurchasePrice: number
	similarModel: string,
	similarCode: string,
	failReason?: string,
	fixedUnitPrice?: number
	initialPurchasePrice?: number
	unit?: string
	attribute?: string
	deviceNum?: string // 设备编号
	unitModel?: string // 机组型号
	reviewNum?: string // 评审单号（二类订单咨询-选型单号）
	productionCode?: string
	productionScheduleCode?: string

	consultCode?: string
	consultId?: number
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
	invisibleFieldTags?: string[]
	uneditableFieldTags?: string[]
	visibleFieldTags?: string[]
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
	updatePriceList?: Function
	loading?: boolean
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
	id: number
	type: string
	open: boolean
	loading: boolean
	submitLoading: boolean
	record?: DataType
	sceneType?: number
	processInstanceId?: string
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
export interface detailConfigType {
	title: string
	top?: number
	list: {
		key: string
		label: string | JSX.Element
		span?: number
		hidden?: boolean
		getTitColor?: boolean | string
		noColon?: boolean | string
		render?: (detailState: any) => JSX.Element | string
	}[]
}

export interface excelRoundType {
	selectValue: string | undefined
	roundValue: string | undefined
	roundType: number | undefined
	roundSelectType: number | undefined
	roundNumber: number | undefined
}

export type { FailData, modalDataType, TabColumnsProps }