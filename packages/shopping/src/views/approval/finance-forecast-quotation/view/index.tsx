import useLocation from '@/hooks/use-location'
import React, { createContext, useEffect } from '@shared/deps/react'
import ForecastQuotation from '@/views/finance/pre-apply/approval/index'

import NoPer from '@/components/no-permission';
import ApplyChangeApprove from '@/views/finance/pre-apply/apply-change-approve';

const Index: React.FC = () => {
    const { state: HistoryState } = useLocation()
    const processKeyType = {
        forecastQuotation: 'finance_forecast_quotation_commercial_submit',
        ForecastQuotationApplyChange: 'finance_forecast_quotation_commercial_modify'
        // priceAppComm: 'finance_price_application_commercial_request_estimate'
    }
    const viweList: { [key: string]: JSX.Element } = {
        [processKeyType.forecastQuotation]: <ForecastQuotation />,
        [processKeyType.ForecastQuotationApplyChange]: <ApplyChangeApprove />,
        // [processKeyType.priceAppComm]: <CommercialRequestEstimate  />
    }

    return (<div>
        {HistoryState?.processKey && viweList?.[HistoryState?.processKey] ? viweList?.[HistoryState?.processKey] : <NoPer />}
    </div>
    )
}

export default Index
