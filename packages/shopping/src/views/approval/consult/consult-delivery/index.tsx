import { FC, useMemo } from '@shared/deps/react'
import { DFCP } from '../../components/drawer-map/interface'
import OrderConsultApprovalDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/approval-drawer'
import { CREATE_CONSULT_STATUS } from '@/views/consult/consult-order/delivery/order-delivery/config'

const ConsultDeliveryAdapter: FC<Partial<DFCP>> = ({
	businessKey,
	processInstanceId,
	onClose,
	open,
	processKey,
	onUpdated
}) => {
	const changeToType = useMemo(() => {
		if (processKey === 'consult_order_delivery_inner') {
			return CREATE_CONSULT_STATUS.FOB
		} else if (processKey === 'consult_order_delivery_inner') {
			return CREATE_CONSULT_STATUS.SECOND_ORDER
		}
		return CREATE_CONSULT_STATUS.FOB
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
