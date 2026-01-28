import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from './components/children'
import { ApplyChangeType } from './const'

const Index: React.FC = () => {
	const [config, setConfig] = useSetState<any>({ showTaskInfo: false })
	return (
        <Approval {...config}>
			<Children type={ApplyChangeType.Approve} onUpdateConfig={setConfig} />
        </Approval>
	)
}

export default Index
