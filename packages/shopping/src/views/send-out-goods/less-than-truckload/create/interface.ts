import React from '@shared/deps/react'
import { Location } from 'react-router-dom'
import { Columns } from '@/views/send-out-goods/redelivery-application/create/components/commodity-select/modal/interface'
import { FailCommodityQty, FailCommodityColumns } from '../../redelivery-application/create/components/fail/interface'
import { COMPONENT_ACTION } from '../../redelivery-application/create/config'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
	action: COMPONENT_ACTION
	formData: {
		[key: string]: any
		redevelopmentPlanItemList: Partial<Columns>[]
	}
}

interface FCP {
	onAsyncInit: () => Promise<void>
}
interface State {
	submit: boolean
	term: Partial<{
		open: boolean
		approve: boolean
		callback: (approve?: boolean) => void
	}>
	fail: Partial<{
		open: boolean
		commodityStatusError: Partial<FailCommodityColumns>[]
		commodityQtyError: Partial<FailCommodityQty>[]
		notExistList: Partial<FailCommodityColumns>[]
		sameWaybillInfoList: Partial<FailCommodityColumns>[]
		errorWarehouseCodeList: Partial<FailCommodityColumns>[]
		errorDeliveryTypeList: Partial<FailCommodityColumns>[]
		message: string
		callback: () => void
	}>
}

export type { Locations, HistoryState, FCP, State }
