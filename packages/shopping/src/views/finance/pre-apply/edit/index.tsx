import useLocation from '@/hooks/use-location'
import React, { createContext } from '@shared/deps/react'
import Create from '../create/index'

const Index: React.FC<any> = (props) => {
    const { state }: any = useLocation()
    return (
        <Create id={state?.id} status={state?.status} type='edit'/>
    )
}

export default Index
