import useLocation from '@/hooks/use-location'
import React, { createContext, useEffect } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { PContextProps } from './interface'
import Approval from '@/components/approval'
import Children from './children'
import CommercialRequestEstimate from '@/views/finance/price-apply/advanceshipment/approve/childrens'
import modules from './index.module.scss';

import ReactBus from '@/utils/react-bus'

const Index: React.FC = () => {
	const { state: HistoryState } = useLocation()
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	const processKeyType = {
		priceApp: 'finance-price-application',
		priceAppComm: 'finance_price_application_commercial_request_estimate',
		priceAppResi: 'finance_price_application_residential_request_estimate',
	}
	const viweList: { [key: string]: JSX.Element } = {
		[processKeyType.priceApp]: <Children onUpdateConfig={setConfig} />,
		[processKeyType.priceAppComm]: <CommercialRequestEstimate onUpdateConfig={setConfig} />,
		[processKeyType.priceAppResi]: <CommercialRequestEstimate onUpdateConfig={setConfig} />,
	}
	const getKey = HistoryState?.processKey ?? processKeyType.priceApp

	return (
		<Approval {...config} className={modules.approves}>
			{viweList?.[getKey] ?? <Children onUpdateConfig={setConfig} />}
		</Approval>
	)
}

export default Index
