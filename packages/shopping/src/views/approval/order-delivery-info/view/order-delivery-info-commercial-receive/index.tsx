import { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import { getDictInfo } from '@/utils'
import Approval from '@/components/approval'
import Children from './children'
import { PContextProps } from './interface'
import { ObjectMapStructure } from '@/utils/dict.handler'
import  modules from './approve.module.scss';

const PContext = createContext<Partial<PContextProps>>({})

export default function index() {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<Approval {...config} className={modules.approves}>
			<PContext.Provider value={{ ...config, onUpdateConfig: setConfig }}>
				<Children />
			</PContext.Provider>
		</Approval>
	)
}

export { PContext }
