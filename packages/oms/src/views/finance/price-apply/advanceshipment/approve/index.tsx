import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval from '@/components/approval'
import  modules from './index.module.scss';
import { PContextProps } from '@/views/approval/finance-price-application/view/interface';
import Childrens from './childrens';


const Index: React.FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	return (
		<Approval {...config}  className={modules.approves}>
			<Childrens onUpdateConfig={setConfig} />
		</Approval>
	)
}

export default Index
