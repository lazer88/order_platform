import React, { useEffect, useMemo } from '@shared/deps/react'
import { useLocation, Location } from 'react-router-dom'
import OrderDeliveryInfoCommercialReceive from './order-delivery-info-commercial-receive'
import OrderDeliveryInfoDomesticShipUpdate from './order-delivery-info-domestic-ship-update'
import OrderDeliveryInfoLtl from './order-delivery-info-ltl'
import ReactBus from '@/utils/react-bus'
import { useMemoizedFn } from '@shared/deps/ahooks'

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
	[PROCESS_KEY.LTL]: OrderDeliveryInfoLtl,
	'': () => <></>
}

const titleMap: Record<string, string> = {
	[PROCESS_KEY.COMMERCIAL_RECEIVE]: '接单审核',
	[PROCESS_KEY.DOMESTIC_SHIP_UPDATE]: '改发申请',
	[PROCESS_KEY.LTL]: '零担改发'
}

const index = () => {
	const { state: History } = useLocation() as Locations
	const { processKey = '' } = History ?? {}
	const Elements = useMemo(() => {
		return processKeyMap[processKey]
	}, [processKey])
	const init = useMemoizedFn(() => {
		ReactBus.$emit('setBreadcrumbLabel', titleMap[processKey ?? ''])
	})

	useEffect(init, [])

	return <Elements />
}

export default index
