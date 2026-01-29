import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from './components/children'
// import { ApplyChangeType } from './const'
import ApplyChange from "@shared/src/views/pre-apply/apply-change-approve";
enum ApplyChangeType {
    Change = 'change',
    Approve = 'approve',
}
const Index: React.FC = () => {
	const [config, setConfig] = useSetState<any>({ showTaskInfo: false })
	return (
        <Approval {...config}>
			<ApplyChange type={ApplyChangeType.Approve} isAdmin onUpdateConfig={setConfig} />
        </Approval>
	)
}

export default Index
