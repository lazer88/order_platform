import { FailCommodityColumns } from '../create/components/fail/interface'

interface State {
	open: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<FailCommodityColumns>[]
	errorWarehouseCodeList: Partial<FailCommodityColumns>[]
}

interface TaskCompletedResult {
	result: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<FailCommodityColumns>[]
	errorWarehouseCodeList: Partial<FailCommodityColumns>[]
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
