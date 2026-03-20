import React from '@shared/deps/react'
import { DFCP } from './interface'
import ConsultOrderDeliveryAndErLeiSubmit from '@/views/approval/consult/consult-order-delivery-and-erlei-submit'
import ConsultTechnology from '@/views/approval/consult/consult-technology'
import ConsultCommercialTool from '@/views/approval/consult/consult-commercial-tool'
import FinanceOriceApplicationCommercialExtend from '@/views/approval/finance/finance-price-application-commercial-extend'
import FinancePriceApplicationCommercialRequestEstimate from '@/views/approval/finance/finance-price-application-commercial-request-estimate'
import ConfirmPaymentApprovalDrawer from '@/views/finance/confirm-payment/apply/components/approve-drawer'

const approvalMap: Record<string, React.FC<DFCP>> = {
	consult_order_delivery: ConsultOrderDeliveryAndErLeiSubmit,
	consult_order_erlei_submit: ConsultOrderDeliveryAndErLeiSubmit,
	consult_technology: ConsultTechnology,
	consult_commercial_tool: ConsultCommercialTool,
	finance_price_application_commercial_extend: FinanceOriceApplicationCommercialExtend,
	finance_price_application_residential_extend: FinanceOriceApplicationCommercialExtend,
	// finance_price_application_commercial_request_estimate: FinancePriceApplicationCommercialRequestEstimate,
    finance_payment_recognition_application_submit: ConfirmPaymentApprovalDrawer
}

const Index: React.FC<DFCP> = props => {
	const { processKey } = props
	const Elements = approvalMap[processKey ?? ''] ?? (() => <></>)

	return <Elements {...props} />
}

export default Index
