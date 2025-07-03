import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from './components/children'
import { PContextProps } from '@/views/approval/finance-price-application/view/interface'

const Index: React.FC<any> = (props) => {
    console.log(props)
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<Approval {...config}>
            <Children {...props} onUpdateConfig={setConfig} />
		</Approval>
	)
}

export default Index
