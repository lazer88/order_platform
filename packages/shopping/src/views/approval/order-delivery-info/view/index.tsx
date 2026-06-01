import useLocation from '@/hooks/use-location'
import React, { useEffect, useMemo } from '@shared/deps/react'
import { Location } from 'react-router-dom'
import OrderDeliveryInfoCommercialReceive from './order-delivery-info-commercial-receive'
import OrderDeliveryInfoDomesticShipUpdate from './order-delivery-info-domestic-ship-update'
import OrderDeliveryInfoLtl from './order-delivery-info-ltl'
import ReactBus from '@/utils/react-bus'
import { useMemoizedFn } from '@shared/deps/ahooks'
import OrderDeliveryInfoCancelApproval from './order_delivery_info_cancel_approval'
import ReceiptFileApproval from '@/views/send-out-goods/receipt-approval/approval'

interface Locations extends Location {
	state: Partial<History> | null
}

interface History {
	processKey: string
}

enum PROCESS_KEY {
	COMMERCIAL_RECEIVE = 'order_delivery_info_commercial_receive',
	DOMESTIC_SHIP_UPDATE = 'order_delivery_info_domestic_ship_update',
	LTL = 'order_delivery_info_ltl',
	DELIVERY_INFO_CANCEL = 'order_delivery_info_cancel_approval',
	RECEIPT_FILE = 'order_delivery_info_receipt_file_approval',
	ORDER_DELIVERY_INFO_DOMESTIC_RECEIVE = 'order_delivery_info_domestic_receive'
}

const processKeyMap: Record<string, React.FC<any>> = {
	// 国内发货
	[PROCESS_KEY.COMMERCIAL_RECEIVE]: OrderDeliveryInfoCommercialReceive,
	[PROCESS_KEY.DOMESTIC_SHIP_UPDATE]: OrderDeliveryInfoDomesticShipUpdate,
	[PROCESS_KEY.LTL]: OrderDeliveryInfoLtl,
	[PROCESS_KEY.DELIVERY_INFO_CANCEL]: OrderDeliveryInfoCancelApproval,
	[PROCESS_KEY.RECEIPT_FILE]: ReceiptFileApproval,
	[PROCESS_KEY.ORDER_DELIVERY_INFO_DOMESTIC_RECEIVE]: OrderDeliveryInfoCommercialReceive,
	'': () => <></>
}

const titleMap: Record<string, string> = {
	[PROCESS_KEY.COMMERCIAL_RECEIVE]: '接单审核',
	[PROCESS_KEY.DOMESTIC_SHIP_UPDATE]: '改发申请',
	[PROCESS_KEY.LTL]: '零担改发',
	[PROCESS_KEY.DELIVERY_INFO_CANCEL]: '发货单取消申请',
	[PROCESS_KEY.RECEIPT_FILE]: '收货函审批'
}

const index = () => {
	const { state: History } = useLocation() as Locations
	const { processKey = '' } = History ?? {}

	const Elements = useMemo(() => {
		return processKeyMap[processKey] ?? (() => <React.Fragment>暂无审批数据</React.Fragment>)
	}, [processKey])
	const init = useMemoizedFn(() => {
		ReactBus.$emit('setBreadcrumbLabel', titleMap[processKey ?? ''])
	})

	useEffect(init, [])

	return <Elements />
}

export default index
