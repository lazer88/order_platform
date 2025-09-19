import { Columns } from '../commodity-tabs/interface'

interface State {
	file: File | null
	templateDownload: {
		loading: boolean
		disabled: boolean
	}
	confirmUpload: {
		loading: boolean
	}
	textImport: {
		value: string
		loading: boolean
	}
	operationResults: Partial<OperationResults>
}

interface Countdown {
	timeStart: number
	timeEnd: number
}

interface OperationResults extends Results {
	open: boolean
}

interface AppointPriceParams {
	commodityId: number
	productionCodeId: number
}

interface AppointPriceResult {
	commodityId: number
	id: number
	name: string
	price: string
	productionCodeId: number
	priceRelationId: number
	type: number
}

interface Results {
	failCommodityList: Partial<FailCommodity>[]
	failNum: number
	nonStandardList: Partial<Columns>[]
	standardList: Partial<Columns>[]
	successNum: number
	secondClassList: Partial<Columns>[]
}

interface FailCommodity {
	commodityStr: string
	failReason: string
	index: number
}

interface RepeatRowKeys {
	standardRepeatRowKeys?: (number | undefined)[]
	nonStandardRepeatRowKeys?: (number | undefined)[]
	secondRepeatRowKeys?: (number | undefined)[]
}

export type { State, Countdown, AppointPriceParams, AppointPriceResult, Results, FailCommodity, RepeatRowKeys }
