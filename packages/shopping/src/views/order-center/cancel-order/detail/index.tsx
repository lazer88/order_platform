import React from '@shared/deps/react'
import { useSetState } from '@shared/deps/ahooks'
import Approval, { FCP as AFCP } from '@/components/approval'
import Children from './children'
import { PContextProps } from '@/views/approval/finance-price-application/view/interface'

const Index: React.FC = () => {
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    return (
        <Approval {...config}>
            <Children onUpdateConfig={setConfig} />
        </Approval>
    )
}

export default Index
