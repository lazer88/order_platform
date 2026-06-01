import useLocation from '@/hooks/use-location'
import { getBtnJurisdiction } from '@/utils/common'
import { Tabs } from '@shared/deps/antd'
import React, { useEffect, useState } from '@shared/deps/react'
import OrderDelivery from './delivery'
import ReactBus from '@/utils/react-bus'
import { useSearchParams } from 'react-router-dom'
import { CONSULT_LIST_TYPE } from './delivery/order-delivery/config'
export default function index() {
	const { state }: any = useLocation()
	
	return (
		<OrderDelivery listType={CONSULT_LIST_TYPE.CONSULT_ORDER} />
	)
}
