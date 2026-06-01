import useLocation from '@/hooks/use-location'
import Approval from "@/components/approval";
import { useSetState } from "ahooks";
;
import CancelChildren from '@/views/send-out-goods/cancel-delivery/detail/children'
import { PContextProps } from "@/views/send-out-goods/cancel-delivery/detail/interface";

const OrderDeliveryInfoCancelApproval: React.FC = () => {
	const [config, setConfig] = useSetState<Partial<PContextProps>>({})
	console.log(config);
	const { pathname, state } = useLocation()
	const { processKey, businessKey, processInstanceId } = state ?? {}

	return (
		<Approval {...config}>
			<CancelChildren onUpdateConfig={setConfig} /> 
		</Approval>
	)
}

export default OrderDeliveryInfoCancelApproval