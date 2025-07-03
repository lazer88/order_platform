import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from './children'
import { PContextProps } from './interface'
import modules from './index.module.scss';

const Index: React.FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({ showTaskInfo: false })
	return (
		<Approval {...config} className={modules.approves}>
			<Children onUpdateConfig={setConfig} />
		</Approval>
	)
}

export default Index
