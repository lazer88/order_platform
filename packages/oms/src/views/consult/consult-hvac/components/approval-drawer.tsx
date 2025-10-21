import DrawerView from "@/components/drawer-view"
import { useSetState } from "@shared/deps/ahooks"
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import Approval from "@/components/approval"
import Children from "./children"

type Props = {
    id: number
    open: boolean
    processInstanceId?: string
    onClose: Function
    onSubmit: Function
}
export default (props: Props) => {
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})

    return (
        <DrawerView width={1200} footer={[]} title={'审批'} open={props.open} onClose={() => props.onClose()}>
            <Approval {...config} isDrawer {...props}>
                <Children {...props} onUpdateConfig={setConfig} />
            </Approval>
        </DrawerView>
    )
}