import React from '@shared/deps/react'
import { DFCP } from './interface'
import FinanceOriceApplicationCommercialExtend from '@/views/approval/finance/finance-price-application-commercial-extend'
import FinancePriceApplicationCommercialRequestEstimate from '@/views/approval/finance/finance-price-application-commercial-request-estimate/index'
import ConsultTechnology from '@/views/approval/consult/consult-technology'
import ConsultTechnologyInner from '@/views/approval/consult/consult-technology-inner'
import ConfirmPaymentApprovalDrawer from '@/views/finance/confirm-payment-apply/components/approve-drawer'
import ConsultDeliveryAdapter from '../../consult/consult-delivery'
import OmsConsultDelivery from '../../consult/consult-delivery/index-oms'
import FinanceForecastQuotationCommercialExtend from '@/views/approval/finance/finance_forecast_quotation_commercial_extend'

const ConsultOrderDelivery: React.FC<Partial<DFCP>> = () => {
	return <div></div>
}

const approvalMap: Record<string, React.FC<Partial<DFCP>>> = {
	consult_order_delivery: OmsConsultDelivery,
	consult_order_delivery_inner: ConsultDeliveryAdapter,
	consult_order_erlei_submit: OmsConsultDelivery,
	consult_order_erlei_inner_submit: ConsultDeliveryAdapter,
	consult_technology: ConsultTechnology,
	consult_technology_inner: ConsultTechnologyInner,
	finance_price_application_commercial_extend: FinanceOriceApplicationCommercialExtend,
	finance_price_application_residential_extend: FinanceOriceApplicationCommercialExtend,
	finance_price_application_commercial_request_estimate: FinancePriceApplicationCommercialRequestEstimate,
	finance_payment_recognition_application_submit: ConfirmPaymentApprovalDrawer,
	finance_forecast_quotation_commercial_extend: FinanceForecastQuotationCommercialExtend
}

const Index: React.FC<Partial<DFCP>> = props => {
	const { processKey } = props
	const Elements = approvalMap[processKey ?? ''] ?? (() => <></>)
	return <Elements {...props} />
}

export default Index
