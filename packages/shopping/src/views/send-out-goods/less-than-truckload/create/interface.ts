import React from '@shared/deps/react'
import { Location } from 'react-router-dom'
import { Columns } from '@/views/send-out-goods/redelivery-application/create/components/commodity-select/modal/interface'
import { FailCommodityQty, FailCommodityStatus } from '../../redelivery-application/create/components/fail/interface'
import { COMPONENT_STATUS } from '../../redelivery-application/create/config'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
	status: COMPONENT_STATUS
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
		commodityStatusError: Partial<FailCommodityStatus>[]
		commodityQtyError: Partial<FailCommodityQty>[]
		notExistList: Partial<FailCommodityStatus>[]
		message: string
		callback: () => void
	}>
}

export type { Locations, HistoryState, FCP, State }
