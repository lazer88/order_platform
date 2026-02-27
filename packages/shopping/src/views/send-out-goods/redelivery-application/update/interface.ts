import { Location } from 'react-router-dom'
import { DELIVERY_TYPE } from '../create/components/receive-info-select/modal/config'
import React from '@shared/deps/react'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
}

interface State {
	loading: boolean
}

interface Result {
	redevelopmentDTO: Partial<Redevelopment>
	detailDTOList: Partial<CommodityInfo>[]
	detailDTORelatedAddressList: Partial<CommodityInfo>[]
	addressDTOList: Partial<Address>[]
	deliveryItemDTOList: Partial<CommodityInfo>[]
}

interface Redevelopment extends Address {
	deliveryType: DELIVERY_TYPE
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
	payPriceDifference: boolean
	acceptSetPacking: number
	isInsured: boolean
}

interface CommodityInfo {
	id: number
	code: string
	originalId: number
	orderDeliveryInfoCode: string
	orderDeliveryPlanItemId: number
	orderDeliveryPlanItemCode: string
	originalDeliveryPlanItemId: number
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
	canRedevelopmentQty: number
	currentApplyQty: number
	releaseQty: number
	commodityQtySubmit: number
	canApplyQtySubmit: number
	applyQtySubmit: number
}

interface ErpDTO {
	erpOrderCode: string
	orderDeliveryPlanItemId: number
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

interface OrderRedeliveryApply {
	orderConsigneeInfoDTO: Partial<Address>
	redevelopmentPlanItemList: Partial<CommodityInfo>[]
}

interface Values {
	applyCode: string
	createdName: string
	rootOrgName: string
	deliveryType: DELIVERY_TYPE
	vehicleSpecificationsList: (string | undefined)[]
	latestCommodityInfo: Record<string, Partial<{ initCanApplyQty: number }>>
	qtyErs: React.ReactNode[]
}

export type { Locations, State, Result, Address, Values, ErpDTO, CommodityInfo, OrderRedeliveryApply }
