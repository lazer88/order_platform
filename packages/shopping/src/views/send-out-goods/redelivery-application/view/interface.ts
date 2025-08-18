import { Location } from 'react-router-dom'
import { ACTION_STATUS } from './config'
import { Values as ValuesDefault, CommodityInfo } from '../update/interface'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
	processInstanceId: string
	action: ACTION_STATUS
	formData: {
		[key: string]: any
	}
}

interface FCP {
	className: string
	onAsyncInit: () => void
}

interface State {
	loading: boolean
	view: boolean
	values: Record<string, any>
}

interface PayPriceDifferenceInfo {
	payPriceDifference: number
	multiplePlacesUnloadDistance: number
	compensationPrice: number
	insufficientVehicleCompensationPrice: number
	priceDifferenceTotal: number
	paymentAccountId: number
	vehicleAllocationPlan: Partial<VehicleAllocationPlan>[]
	applyFailRecord: Partial<RedevelopmentFailRecord>[]
	failRecord: Partial<RedevelopmentFailRecord>[]
	ltlInfoList: Partial<LtlInfo>[]
	paymentProof: Partial<{ fileName: string; fileUrl: string }>[]
	invoice: Partial<{ fileName: string; fileUrl: string }>[]
	invoicingInfo: string
}

interface VehicleAllocationPlan {
	vehicleSpecifications: string
	qty: number
}

interface RedevelopmentFailRecord {
	orderDeliveryPlanItemCode: string
	originalDeliveryPlanItemCode: string
	commodityModel: string
	omsOperateResultMessage: string
	submitResultMessage: string
}

interface LtlInfo {}

type Values = ValuesDefault & PayPriceDifferenceInfo

export type { Locations, FCP, State, PayPriceDifferenceInfo, RedevelopmentFailRecord, Values, CommodityInfo }
