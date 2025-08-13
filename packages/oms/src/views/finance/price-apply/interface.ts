

interface Columns {
	id: number
	statusActionList?: string[]
	actionList?: string[]
	sceneType?: number
	processInstanceId?: string
	priceApplicationId?: number
	endTime?: string
	naturePriceApplicationId?: number
	estimatePriceApplicationId?: number
	processInstanceName?: string
	nature?: number
	applicationTime?: number
	startTime?: number
	applicantName?: string
	endTimeBeforeExtension?: number
	priceCode?: string
	estimateDeliveryTime?: number
	code?: string
	extensionDescription?: string
	extendTimes?: number
	extensionApplicationStatus?: number
}

interface ColumnsConfig {
	tabs: string
	Operate: React.FC<Columns & { tabKey: string, selectFun?: string }>
}


export type { Columns, ColumnsConfig }