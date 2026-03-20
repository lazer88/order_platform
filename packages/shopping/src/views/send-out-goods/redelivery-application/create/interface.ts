import { Location } from 'react-router-dom'
import { Values } from './components/order-redelivery-apply-list/interface'
import { DELIVERY_TYPE } from './components/receive-info-select/modal/config'
import { FailCommodityQty, FailCommodityColumns } from './components/fail/interface'
import { COMPONENT_ACTION } from './config'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	action: COMPONENT_ACTION
	businessKey: string
	deliveryType: DELIVERY_TYPE
	formData: {
		[key: string]: any
		orderRedeliveryApplyList?: Partial<Values>[]
	}
}

interface FCP {
	onAsyncInit: () => Promise<DELIVERY_TYPE>
}
interface State {
	loading: boolean
	submit: boolean
	fail: Partial<{
		open: boolean
		commodityStatusError: Partial<FailCommodityColumns>[]
		commodityQtyError: Partial<FailCommodityQty>[]
		notExistList: Partial<FailCommodityColumns>[]
		errorErpCodeList: Partial<FailCommodityColumns>[]
		sameWaybillInfoList: Partial<FailCommodityColumns>[]
		errorWarehouseCodeList: Partial<FailCommodityColumns>[]
		errorDeliveryTypeList: Partial<FailCommodityColumns>[]
		message: string
	}>
}

interface DeliveryTypeConfig {
	deliveryTypeList: string[]
	deliveryTypeMethodMap: Record<string, string[]>
}

export type { Locations, HistoryState, FCP, State, DeliveryTypeConfig }
