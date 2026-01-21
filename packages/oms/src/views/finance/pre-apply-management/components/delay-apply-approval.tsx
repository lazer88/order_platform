import { useSetState } from "@shared/deps/ahooks"
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import Children from "./children"
import ApprovalDrawer from "@/components/approval/components/approval-drawer"

export default (props: any)  => {
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})

    return (
        <ApprovalDrawer title="延期申请单审批" {...props} {...config}>
            <Children {...props} onUpdateConfig={setConfig} />
        </ApprovalDrawer>
    )
}