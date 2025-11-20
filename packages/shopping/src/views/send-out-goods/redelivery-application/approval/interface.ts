import { FailCommodityColumns } from '@/views/finance/invoicing/create/interface'

interface State {
	open: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<FailCommodityColumns>[]
}

interface TaskCompletedResult {
	result: boolean
	noRedevelopmentQtyList: Partial<NoRedevelopmentQty>[]
	redevelopmentFailList: Partial<RedevelopmentFail>[]
	errorErpCodeList: Partial<FailCommodityColumns>[]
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
