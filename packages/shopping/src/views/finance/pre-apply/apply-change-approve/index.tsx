import ApplyChange from "../apply-change";
import { ApplyChangeType } from "../apply-change/const";

export default function ApplyChangeApprove(props: { onUpdateConfig: (config: any) => void }) {
    const { onUpdateConfig } = props
    return <ApplyChange type={ApplyChangeType.Approve} onUpdateConfig={onUpdateConfig} />

}