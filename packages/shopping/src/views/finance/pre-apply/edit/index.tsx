import React, { createContext } from '@shared/deps/react'
import Create from '../create/index'
import { useLocation } from 'react-router-dom'

const Index: React.FC<any> = (props) => {
    const { state }: any = useLocation()
    return (
        <Create id={state?.id} status={state?.status} type='edit'/>
    )
}

export default Index
