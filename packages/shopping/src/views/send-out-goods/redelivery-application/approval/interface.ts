import { ErrorErpCode } from '../create/components/fail/interface'

interface State {
	open: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<ErrorErpCode>[]
}

interface TaskCompletedResult {
	result: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<ErrorErpCode>[]
}

interface NoRedevelopmentQty {
	commodityModel: string
	deliveryPlanItemCode: string
}

interface RedevelopmentFail {
	deliveryPlanItemCode: string
	failMsg: string
}

export type { State, TaskCompletedResult, NoRedevelopmentQty, RedevelopmentFail }
