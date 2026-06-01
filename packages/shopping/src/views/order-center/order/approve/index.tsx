import useLocation from '@/hooks/use-location'
import React from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from './children'
import { PContextProps } from '@/views/approval/finance-price-application/view/interface'

import CancelChildren from '@/views/order-center/cancel-order/detail/children'

const Index: React.FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	const { pathname, state } = useLocation()
	const { processKey, businessKey, processInstanceId } = state ?? {}
	console.log(state);

	return (
		<Approval {...config}>
			{
				processKey === 'order_info_cancel_approval' ? <CancelChildren onUpdateConfig={setConfig} /> : <Children onUpdateConfig={setConfig} />
			}
		</Approval>
	)
}

export default Index
