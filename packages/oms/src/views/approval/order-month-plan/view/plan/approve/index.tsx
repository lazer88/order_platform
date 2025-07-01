import React, { createContext } from 'react'
import { useSetState } from 'ahooks'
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
