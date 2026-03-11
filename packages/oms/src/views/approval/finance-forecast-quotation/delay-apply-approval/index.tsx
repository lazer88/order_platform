import { useSetState } from "@shared/deps/ahooks"
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import Children from "@/views/finance/pre-apply-management/components/children"
import Approval from "@/components/approval"

export default (props: any)  => {
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    return (
        <Approval {...props} {...config}>
            <Children {...props} onUpdateConfig={setConfig} />
        </Approval>
    )
}