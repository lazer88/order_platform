import React from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval from '@/components/approval'
import Children from './children'
import { PContextProps } from './interface'
import { useLocation } from 'react-router-dom'
import CancelChildren from '@/views/order-management/cancel-order/detail/children'
const Index: React.FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	console.log(config);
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

