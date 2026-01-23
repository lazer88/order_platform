import React, { createContext, useEffect } from '@shared/deps/react'
import ForecastQuotation from '@/views/finance/pre-apply-management/pre-apply/approval/index'
import { useLocation } from 'react-router-dom'
import NoPer from '@/components/no-permission';

const Index: React.FC = () => {
    const { state: HistoryState } = useLocation()
    const processKeyType = {
        forecastQuotation: 'finance_forecast_quotation_commercial_submit',
        // priceAppComm: 'finance_price_application_commercial_request_estimate'
    }
    const viweList: { [key: string]: JSX.Element } = {
        [processKeyType.forecastQuotation]: <ForecastQuotation />,
        // [processKeyType.priceAppComm]: <CommercialRequestEstimate  />
    }

    return (<div>
        {HistoryState?.processKey && viweList?.[HistoryState?.processKey] ? viweList?.[HistoryState?.processKey] : <NoPer />}
    </div>
    )
}

export default Index
