import { useSetState } from '@shared/deps/ahooks'
import Approve from '@/views/finance/price-apply/components/extension-drawer/index'
import { drawerStateType } from '@/views/finance/price-apply/components/interface'
import { DFCP } from '../../components/drawer-map/interface'
import { useEffect } from '@shared/deps/react'

const Index: React.FC<DFCP> = props => {

    const { status, open, processInstanceId, onUpdated, VIEW_TEXT, businessKey } = props ?? {}

    const [extensionDrawerState, setExtensionDrawerState] = useSetState<drawerStateType>({
        id: 0,
        type: '',
        open: false,
        loading: false,
        submitLoading: false,
    })

    useEffect(() => {
        if (open) {
            setExtensionDrawerState({ type: 'approve', open: true, id: Number(businessKey), processInstanceId })
        } else {
            setExtensionDrawerState({ type: '', open: false, loading: false, submitLoading: false, processInstanceId })
        }

    }, [open, processInstanceId])

    const onClose = () => {
        setExtensionDrawerState({ type: '', open: false, loading: false, submitLoading: false })
        const event = null as unknown as React.MouseEvent
        props?.onClose?.(event)
    }
    return <Approve
        drawerState={extensionDrawerState}
        setDrawerState={setExtensionDrawerState}
        onClose={() => onClose()}
        onSubmit={() => {
            onUpdated()
            onClose()
        }}
    />
}
export default Index
