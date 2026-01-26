import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from '../approval/components/children'
import { ApplyChangeType } from '../approval/const'

const Index: React.FC = () => {
	const [config, setConfig] = useSetState<any>({ showTaskInfo: false })
	return (
		<Approval {...config} see={true}>
			<Children type={ApplyChangeType.View} onUpdateConfig={setConfig} />
		</Approval>
	)
}

export default Index
