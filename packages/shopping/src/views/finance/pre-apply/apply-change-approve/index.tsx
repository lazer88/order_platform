import { useSetState } from "ahooks";
import ApplyChange from "@shared/src/views/pre-apply/apply-change-approve";
import { ApplyChangeType } from "../apply-change/const";
import Approval from '@/components/approval'

export default function ApplyChangeApprove() {
    const [config, setConfig] = useSetState<any>({ showTaskInfo: false })
    return (
        <Approval {...config}>
            <ApplyChange type={ApplyChangeType.Approve} onUpdateConfig={setConfig} />
        </Approval>
    )

}