import useLocation from '@/hooks/use-location'
import React, { createContext, useEffect } from '@shared/deps/react'
import ForecastQuotation from '@/views/finance/pre-apply-management/pre-apply/approval/index'
import ChangeApply from '@/views/finance/pre-apply-management/change-apply/approval'

import NoPer from '@/components/no-permission';
import DelayApplyApproval from '../delay-apply-approval';

const Index: React.FC = () => {
    const { state: HistoryState } = useLocation()
    const processKeyType = {
        forecastQuotation: 'finance_forecast_quotation_commercial_submit',
        // priceAppComm: 'finance_price_application_commercial_request_estimate'
        delayApply: 'finance_forecast_quotation_commercial_extend',
        changeApply: 'finance_forecast_quotation_commercial_modify'
    }
    const viweList: { [key: string]: JSX.Element } = {
        [processKeyType.forecastQuotation]: <ForecastQuotation />,
        [processKeyType.changeApply]: <ChangeApply />,
        [processKeyType.delayApply]: <DelayApplyApproval  id={HistoryState.businessKey}/>
        // [processKeyType.priceAppComm]: <CommercialRequestEstimate  />
    }

    return (<div>
        {HistoryState?.processKey && viweList?.[HistoryState?.processKey] ? viweList?.[HistoryState?.processKey] : <NoPer />}
    </div>
    )
}

export default Index
