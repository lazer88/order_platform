import { AContext } from '@/views/consult/components/approval'
import  {useSetState, SetState, useMemoizedFn } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'

import { MyDrawerProps } from '../..'
import { TShowType } from '@/views/consult/consult-order/futures'
import OtherTechnology from '@shared/src/views/consult-technology/other-technology/detail/children'

interface PContextProps extends AFCP {
    onUpdateConfig?: SetState<Partial<PContextProps>>
    otherDrawer: MyDrawerProps
    setOtherDrawer: SetState<MyDrawerProps>
    state: TShowType
    getPageList: Function
}

export default function index(props: Partial<PContextProps>) {
    

    return (
        <>
            <OtherTechnology {...props} AContext={AContext}/>
        </>
    )
}