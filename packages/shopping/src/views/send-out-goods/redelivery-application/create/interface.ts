import { Location } from 'react-router-dom'
import { Values } from './components/order-redelivery-apply-list/interface'
import { DELIVERY_TYPE } from './components/receive-info-select/modal/config'
import { ErrorErpCode, FailCommodityQty, FailCommodityStatus } from './components/fail/interface'
import { COMPONENT_STATUS } from './config'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	status: COMPONENT_STATUS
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
		commodityStatusError: Partial<FailCommodityStatus>[]
		commodityQtyError: Partial<FailCommodityQty>[]
		notExistList: Partial<FailCommodityStatus>[]
		errorErpCodeList: Partial<ErrorErpCode>[]
		message: string
	}>
}

interface DeliveryTypeConfig {
	deliveryTypeList: string[]
	deliveryTypeMethodMap: Record<string, string[]>
}

export type { Locations, HistoryState, FCP, State, DeliveryTypeConfig }
