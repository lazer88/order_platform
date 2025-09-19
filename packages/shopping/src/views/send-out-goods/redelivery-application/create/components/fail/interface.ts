import { ModalProps } from '@shared/deps/antd'

interface Fail extends ModalProps {
	commodityStatusError: Partial<FailCommodityStatus>[]
	commodityQtyError: Partial<FailCommodityQty>[]
	notExistList: Partial<FailCommodityStatus>[]
	errorErpCodeList: Partial<ErrorErpCode>[]
	message: string
}

interface SubmitResult {
	errorRedevelopmentStatusList: Partial<FailCommodityStatus>[]
	errorApplySumList: Partial<FailCommodityQty>[]
	errorStatusList: Partial<FailCommodityStatus>[]
	errorErpCodeList: Partial<ErrorErpCode>[]
	notExistList: Partial<FailCommodityQty>[]
	issuedInAdvanceNotShipList: Partial<FailCommodityStatus>[]
	failMsg: string
}

interface FailCommodityStatus {
	code: string
	applyCode: string
	redevelopmentStatus: number
}

interface FailCommodityQty {
	code: string
	applyQty: string
	canApplyQty: number
}

interface ErrorErpCode {
	code: string
}

export type { Fail, SubmitResult, FailCommodityStatus, FailCommodityQty, ErrorErpCode }
