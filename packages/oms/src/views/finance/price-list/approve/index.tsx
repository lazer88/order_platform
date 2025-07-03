import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { PContextProps } from './interface'
import Approval from '@/components/approval'
import Children from './children'

const PContext = createContext<Partial<PContextProps>>({})

const Index: React.FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})

	return (
		<Approval {...config}>
			<PContext.Provider value={{ ...config, onUpdateConfig: setConfig }}>
				<Children />
			</PContext.Provider>
		</Approval>
	)
}

export { PContext }

export default Index
