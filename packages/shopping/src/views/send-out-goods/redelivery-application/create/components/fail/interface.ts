import { ModalProps } from '@shared/deps/antd'

interface Fail extends ModalProps {
	commodityStatusError: Partial<FailCommodityColumns>[]
	commodityQtyError: Partial<FailCommodityColumns>[]
	notExistList: Partial<FailCommodityColumns>[]
	errorErpCodeList: Partial<FailCommodityColumns>[]
	sameWaybillInfoList: Partial<FailCommodityColumns>[]
	errorWarehouseCodeList: Partial<FailCommodityColumns>[]
	errorDeliveryTypeList: Partial<FailCommodityColumns>[]
	message: string
}

interface SubmitResult {
	errorRedevelopmentStatusList: Partial<FailCommodityColumns>[]
	errorApplySumList: Partial<FailCommodityColumns>[]
	errorStatusList: Partial<FailCommodityColumns>[]
	errorErpCodeList: Partial<FailCommodityColumns>[]
	notExistList: Partial<FailCommodityColumns>[]
	errorWarehouseCodeList: Partial<FailCommodityColumns>[]
	issuedInAdvanceNotShipList: Partial<FailCommodityColumns>[]
	errorDeliveryTypeList: Partial<FailCommodityColumns>[]
	sameConsigneePlanItemCodeList: string[]
	failMsg: string
}

interface FailCommodityColumns {
	code: string
	applyCode: string
	redevelopmentStatus: number
	deliveryPlanItemCode: string
}

interface FailCommodityQty {
	code: string
	applyQty: string
	canApplyQty: number
}

export type { Fail, SubmitResult, FailCommodityColumns, FailCommodityQty }
