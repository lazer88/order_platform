import { useSetState } from "ahooks";
import ApplyChange from "../apply-change";
import { ApplyChangeType } from "../apply-change/const";
import Approval, { FCP as AFCP } from '@/components/approval'

export default function ApplyChangeApprove() {
    const [config, setConfig] = useSetState<any>({ showTaskInfo: false })
    return (
        <Approval {...config}>
            <ApplyChange type={ApplyChangeType.Approve} onUpdateConfig={setConfig} />
        </Approval>
    )

}