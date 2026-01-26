import { useSetState } from "ahooks";
import ApplyChange from "..";
import { ApplyChangeType } from "../const";
import Approval from '@/components/approval'

export default function ApplyChangeApprove() {
    const [config, setConfig] = useSetState<any>({ showTaskInfo: false })
    return (
        <Approval {...config}>
            <ApplyChange type={ApplyChangeType.Approve} onUpdateConfig={setConfig} />
        </Approval>
    )

}