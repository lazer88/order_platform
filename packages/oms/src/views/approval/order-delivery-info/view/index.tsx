import React, { useEffect } from '@shared/deps/react'
import { useLocation, Location } from 'react-router-dom'
import OrderDeliveryInfoCommercialReceive from '@/views/order-management/delivery/approve'
import OrderDeliveryInfoDomesticShipUpdate from '@/views/order-management/redelivery-application/approval'
import OrderDeliveryInfoLtl from '@/views/order-management/less-than-truckload/approval'
import ReactBus from '@/utils/react-bus'

interface Locations extends Location {
	state: Partial<History> | null
}

interface History {
	processKey: string
}

enum PROCESS_KEY {
	COMMERCIAL_RECEIVE = 'order_delivery_info_commercial_receive',
	DOMESTIC_SHIP_UPDATE = 'order_delivery_info_domestic_ship_update',
	LTL = 'order_delivery_info_ltl'
}

const processKeyMap: Record<string, React.FC<any>> = {
	// 国内发货
	[PROCESS_KEY.COMMERCIAL_RECEIVE]: OrderDeliveryInfoCommercialReceive,
	[PROCESS_KEY.DOMESTIC_SHIP_UPDATE]: OrderDeliveryInfoDomesticShipUpdate,
	[PROCESS_KEY.LTL]: OrderDeliveryInfoLtl
}

const titleMap: Record<string, string> = {
	[PROCESS_KEY.COMMERCIAL_RECEIVE]: '接单审核',
	[PROCESS_KEY.DOMESTIC_SHIP_UPDATE]: '改发申请',
	[PROCESS_KEY.LTL]: '零担改发'
}

const Index: React.FC = () => {
	const { state: History } = useLocation() as Locations
	const { processKey } = History ?? {}
	const Elements = processKeyMap[processKey ?? ''] ?? (() => <></>)
	const init = () => {
		ReactBus.$emit('setBreadcrumbLabel', titleMap[processKey ?? ''])
	}

	useEffect(init, [])

	return <Elements />
}

export default Index
