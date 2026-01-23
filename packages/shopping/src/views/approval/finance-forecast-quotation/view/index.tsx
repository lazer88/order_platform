import React, { useMemo } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval from '@/components/approval'

import { useLocation } from 'react-router-dom'
import { PContextProps } from '../../finance-price-application/view/interface'
import ApplyChangeApprove from '@/views/finance/pre-apply/apply-change-approve'

const Index: React.FC = () => {
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    console.log(config);
    const { pathname, state } = useLocation()
    const { processKey, businessKey, processInstanceId } = state ?? {}

    const Children = useMemo(() => {
        switch (processKey) {
            case 'finance_forecast_quotation_commercial_modify':
                return <ApplyChangeApprove onUpdateConfig={setConfig} />
            default:
                return <div></div>
        }
    }, [processKey])

    return (
        <Approval {...config}>
            {Children}
        </Approval>
    )
}

export default Index