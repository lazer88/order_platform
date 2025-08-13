import { FC, useMemo } from '@shared/deps/react'
import { DFCP } from '../../components/drawer-map/interface'
import OrderConsultApprovalDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/approval-drawer'
import {
	CONSULT_LIST_TYPE,
	CONSULT_PROCESS_KEY,
	CREATE_CONSULT_STATUS
} from '@/views/consult/consult-order/delivery/order-delivery/config'

const ConsultDeliveryAdapter: FC<Partial<DFCP>> = ({
	businessKey,
	processInstanceId,
	onClose,
	open,
	processKey,
	onUpdated
}) => {
	const changeToType = useMemo(() => {
        // 货期咨询下没办法知道值，传入3会导致部分找不到数据
		if (CONSULT_PROCESS_KEY[CONSULT_LIST_TYPE.CONSULT_ORDER].includes(processKey as string)) {
			return undefined
		} else if (CONSULT_PROCESS_KEY[CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER].includes(processKey as string)) {
			return CREATE_CONSULT_STATUS.SECOND_ORDER
		}
		return undefined
	}, [processKey])

	const data = useMemo(() => {
		return {
			id: Number(businessKey),
			consultType: changeToType,
			processInstanceId
		}
	}, [businessKey, changeToType, processInstanceId])

	return (
		<OrderConsultApprovalDrawer
			open={open}
			onClose={onClose as any}
			data={data}
			processInstanceId={processInstanceId}
			businessKey={businessKey}
			onUpdated={onUpdated}
		/>
	)
}

export default ConsultDeliveryAdapter
