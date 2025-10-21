import React, { createContext } from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Create from '../create/index'
import { PContextProps } from '@/views/approval/finance-price-application/view/interface'
import { useLocation } from 'react-router-dom'

const Index: React.FC<any> = (props) => {
	const { state }: any = useLocation()
	return (
        <Create id={state.id} status={ state.status} />
	)
}

export default Index
