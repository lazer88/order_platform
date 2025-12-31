interface State {
	open: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<ErrorErpCode>[]
	errorWarehouseCodeList: Partial<ErrorErpCode>[]
}

interface TaskCompletedResult {
	result: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<ErrorErpCode>[]
	errorWarehouseCodeList: Partial<ErrorErpCode>[]
}

interface NoRedevelopmentQty {
	commodityModel: string
	deliveryPlanItemCode: string
}

interface RedevelopmentFail {
	deliveryPlanItemCode: string
	failMsg: string
}
interface ErrorErpCode {
	code: string
}

export type { State, TaskCompletedResult, NoRedevelopmentQty, RedevelopmentFail, ErrorErpCode }
