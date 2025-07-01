import OrderDelivery from '../consult-order/delivery'
import { CONSULT_LIST_TYPE } from '../consult-order/delivery/order-delivery/config'

const ConsultSecondOrder = () => {
	return <OrderDelivery listType={CONSULT_LIST_TYPE.CONSULT_SECOND_ORDER} />
}

export default ConsultSecondOrder
