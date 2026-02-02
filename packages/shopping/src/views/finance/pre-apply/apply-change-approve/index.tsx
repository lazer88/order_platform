import { useSetState } from "ahooks";
import ApplyChange from "@shared/src/views/pre-apply/apply-change-approve";
import { ApplyChangeType } from "../apply-change/const";
import Approval from '@/components/approval'
import { getLatestRejectTaskByInstance } from "@/api/approval";

export default function ApplyChangeApprove() {
    const [config, setConfig] = useSetState<any>({ showTaskInfo: true })
    return (
        <Approval {...config} getTaskListPage={getLatestRejectTaskByInstance}>
            <ApplyChange type={ApplyChangeType.Approve} onUpdateConfig={setConfig} />
        </Approval>
    )

}