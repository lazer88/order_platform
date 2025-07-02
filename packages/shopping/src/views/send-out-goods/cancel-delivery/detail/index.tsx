import { createContext, FC } from 'react'
import { useSetState } from 'ahooks'
import Approval from '@/components/approval'
import Children from './children'
import { PContextProps } from './interface'

const PContext = createContext<Partial<PContextProps>>({})

const Index: FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<Approval {...config}>
			<PContext.Provider value={{ ...config, onUpdateConfig: setConfig }}>
				<Children />
			</PContext.Provider>
		</Approval>
	)
}

export default Index

export { PContext }
