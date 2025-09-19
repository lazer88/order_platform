import { SetState } from '@shared/deps/ahooks'
import { Columns, TABS_KEY } from './components/commodity-tabs/interface'
import {
	STANDARD_LIST_NAME,
	STANDARD_SELECTED_ROW_KEYS_NAME,
	NON_STANDARD_LIST_NAME,
	NON_STANDARD_SELECTED_ROW_KEYS_NAME,
	SECOND_LIST_NAME,
	SECOND_SELECTED_ROW_KEYS_NAME
} from './config'
import { FormInstance } from '@shared/deps/antd'

type SELECTED_ROW_KEYS_TYPE =
	| typeof STANDARD_SELECTED_ROW_KEYS_NAME
	| typeof NON_STANDARD_SELECTED_ROW_KEYS_NAME
	| typeof SECOND_SELECTED_ROW_KEYS_NAME

interface QuickContextProps {
	form: FormInstance
	tabsKey: TABS_KEY
	[STANDARD_LIST_NAME]: Partial<Columns>[]
	[STANDARD_SELECTED_ROW_KEYS_NAME]: React.Key[]
	[NON_STANDARD_LIST_NAME]: Partial<Columns>[]
	[NON_STANDARD_SELECTED_ROW_KEYS_NAME]: React.Key[]
	[SECOND_LIST_NAME]: Partial<Columns>[]
	[SECOND_SELECTED_ROW_KEYS_NAME]: React.Key[]
	setQuickContext: SetState<Partial<Omit<QuickContextProps, 'setQuickContext'>>>
}

interface State {
	loading: boolean
	submit: boolean
	settlementConfirm: {
		open: boolean
		failCommodityList: Partial<FailCommodity>[]
	}
}

interface CheckCommondity {
	code: string
	commodityId: number
	displayName: string
	model: string
	title: string
	orderQuantity: number
	productionCodeId: number
	saleType: number
}

interface CheckResult {
	failCommodityList: Partial<FailCommodity>[]
	resultFlag: boolean
}

interface FailCommodity {
	commodityId: number
	title: string
	model: string
	code: string
	displayName: string
	reason: string
}

interface SubmitOrderCommodity {
	commodityId: number
	commodityCode: string
	commodityModel: string
	commodityPrice: string
	commodityPriceName: string
	commodityPriceType: number
	commodityTotalQty: number
	isCustomize: boolean
	productLine: number
	productionCodeId: number
	productionCode: string
	specifiedPriceId: number
	priceRelationId: number
	commodityAttribute: number
	deliveryPeriod: number
	actualPaymentPrice: string
	displayName: string
	commoditySpecifications: string
}

interface SubmitOrderResult {
	consignee: string
	customerName: string
	orderSettleKey: string
	orderType: number
	supplier: number
	supplierName: string
	supplierOutletsId: number
}

export type {
	SELECTED_ROW_KEYS_TYPE,
	QuickContextProps,
	State,
	CheckCommondity,
	CheckResult,
	FailCommodity,
	SubmitOrderCommodity,
	SubmitOrderResult
}
