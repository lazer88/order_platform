
import  { SetState } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'
import { AContext } from '../approval'
import { MyDrawerProps, TShowType } from '.'
import OtherTechnology from '@shared/src/views/consult-technology/other-technology/detail/children'

interface PContextProps extends AFCP {
    onUpdateConfig?: SetState<Partial<PContextProps>>
    otherDrawer: MyDrawerProps
    setOtherDrawer: any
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