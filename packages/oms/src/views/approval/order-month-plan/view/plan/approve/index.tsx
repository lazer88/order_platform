import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval from '@/components/approval'
import Children from './children'
import { PContextProps } from '@/views/order-management/delivery/approve/interface'

const Index: React.FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<Approval {...config}>
			<Children onUpdateConfig={setConfig} />
		</Approval>
	)
}

export default Index
