import { Location } from 'react-router-dom'
import { ACTION_STATUS } from './config'
import { FormInstance, WatchProperties } from '@/components/form-render'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
	action: ACTION_STATUS
	processInstanceId: string
	formData: {
		[key: string]: any
	}
}

interface FCP {
	watch: WatchProperties
	onAsyncInit: () => void
}

interface State {
	loading: boolean
	view: boolean
	uneditableFieldTags: string[]
	visibleFieldTags: string[]
	values: Record<string, any>
}

interface Result {
	redevelopmentDTO: Partial<Redevelopment>
	detailDTOList: Partial<CommodityInfo>[]
	detailDTORelatedAddressList: Partial<CommodityInfo>[]
	addressDTOList: Partial<Address>[]
	deliveryItemDTOList: Partial<DeliveryItem>[]
}

interface DeliveryItem {}

interface Redevelopment extends Address {
	deliveryType: string
	deliveryMethod: string
	warehouseCode: string
	createdName: string
	rootOrgName: string
	selfPickupFile: string
	pickupTime: number
	compactVehicleReason: string
	multiplePlacesUnload: boolean
	logisticsCompany: string
	insuredAmount: number
	applyCode: string
	acceptSetPacking: number
	isInsured: boolean
	finalProductStorageRemark: string
}

interface CommodityInfo {
	id: number
	orderDeliveryInfoCode: string
	orderDeliveryInfoId: number
	orderDeliveryPlanItemCode: string
	originalDeliveryPlanItemId: string
	originalDeliveryPlanItemCode: string
	erpDTOList: Partial<ErpDTO>[]
	commodityCode: string
	commodityModel: string
	commodityQty: number
	canApplyQty: number
	deliveryPlanItemStatus: number
	redevelopmentAddressId: number
	shippedQty: number
	allocatedQty: number
	applyQty: number
	redevelopmentSatisfiable: boolean
	redevelopmentNotSatisfiableReason: number
	redevelopmentNotSatisfiableReasonMsg: string
	erpSellableStockQuantity: number
	deliveryBatchNum: number
	warehouseCode: string
}

interface ErpDTO {
	erpOrderCode: string
}

interface Address {
	id: number
	consigneeName: string
	consigneePhoneNumber: string
	idCardNumber: string
	licensePlateNumber: string
	provinceCode: string
	provinceName: string
	cityCode: string
	cityName: string
	areaCode: string
	areaName: string
	townCode: string
	townName: string
	detailedAddress: string
}

interface Values extends PayPriceDifferenceInfo {
	applyCode: string
	createdName: string
	rootOrgName: string
	deliveryType: string
	vehicleSpecificationsList: (string | undefined)[]
	paymentAccount: Partial<PaymentAccountProps>[]
	applyFailRecord: Partial<RedevelopmentFailRecord>[]
	failRecord: Partial<RedevelopmentFailRecord>[]
	vehicleAllocationPlanList: Partial<VehicleAllocationPlan>[]
	allocateVehicleInfoList: Partial<VehicleAllocationPlan>[]
	latestCommodityInfo: Record<string, Partial<{ initCanApplyQty: number }>>
	ltlInfoList: Partial<LtlInfo>[]
	paymentProof: Partial<{ fileName: string; fileUrl: string }>[]
	invoice: Partial<{ fileName: string; fileUrl: string }>[]
	invoicingInfo: string
}

interface PaymentAccountProps {
	id: number
	taxpayerName: string
	taxpayerCode: string
	address: string
	phoneNumber: string
	accountBank: string
	account: string
}

interface RedevelopmentFailRecord {
	orderDeliveryPlanItemCode: string
	originalDeliveryPlanItemCode: string
	commodityModel: string
	omsOperateResultMessage: string
	omsOperateResult: number
	submitResult: number
	submitResultMessage: string
}

interface VehicleAllocationPlan {
	vehicleSpecifications: string
	qty: number
}

interface PayPriceDifferenceInfo {
	payPriceDifference: number
	multiplePlacesUnloadDistance: number
	compensationPrice: number
	insufficientVehicleCompensationPrice: number
	priceDifferenceTotal: number
	paymentAccountId: number
	vehicleAllocationPlan: Partial<VehicleAllocationPlan>[]
}

interface LtlInfo {}
interface ViewRefProps extends FormInstance {
	uneditableFieldTags?: string[]
	visibleFieldTags?: string[]
}

export type {
	Locations,
	FCP,
	State,
	Result,
	CommodityInfo,
	Values,
	ErpDTO,
	RedevelopmentFailRecord,
	PayPriceDifferenceInfo,
	ViewRefProps
}
