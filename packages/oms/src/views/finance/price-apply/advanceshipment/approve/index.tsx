import React, { createContext } from 'react'
import { useSetState } from 'ahooks'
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
