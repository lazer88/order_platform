import { useSetState } from '@shared/deps/ahooks'
import Approve from '@/views/finance/price-apply/components/advance-shipment-drawer/index'
import { drawerStateType } from '@/views/finance/price-apply/components/interface'
import { DFCP } from '../../components/drawer-map/interface'
import { useEffect } from '@shared/deps/react'

const Index: React.FC<DFCP> = props => {

    const { open, processInstanceId, VIEW_TEXT, businessKey, onUpdated } = props ?? {}

    const [advanceShipmentDrawerState, setAdvanceShipmentDrawerState] = useSetState<drawerStateType>({
        id: 0,
        type: '',
        open: false,
        loading: false,
        submitLoading: false,
    })

    const onClose = () => {
        setAdvanceShipmentDrawerState({ type: '', open: false, loading: false, submitLoading: false })
        const event = null as unknown as React.MouseEvent
        props?.onClose?.(event)
    }

    useEffect(() => {
        if (open) {
            setAdvanceShipmentDrawerState({ type: VIEW_TEXT == '查看表单' ? 'look' : 'approve', open: true, id: Number(businessKey), processInstanceId })
        } else {
            setAdvanceShipmentDrawerState({ type: '', open: false, loading: false, submitLoading: false })
        }

    }, [open, processInstanceId])

    return <Approve
        drawerState={advanceShipmentDrawerState}
        setDrawerState={setAdvanceShipmentDrawerState}
        onClose={() => onClose()}
        onSubmit={() => {
            onUpdated()
            onClose()
        }}
    />
}
export default Index
