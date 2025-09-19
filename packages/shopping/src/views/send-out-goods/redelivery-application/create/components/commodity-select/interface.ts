import { Location } from 'react-router-dom'
import { WidgetProps } from '@/components/form-render'
import React from '@shared/deps/react'
import { Columns } from './modal/interface'
import { Dependent } from '../order-redelivery-apply-list/interface'
import { COMPONENT_ACTION } from '../../config'

interface Locations extends Location {
	state: Partial<History> | null
}

interface History {
	action: COMPONENT_ACTION
	orderDeliveryInfoCode: string
	warehouseCode: string
	commoditySelectOpen: boolean
	latestCommodityInfo: Record<string, { initCanApplyQty: number }>
}

interface FCP extends WidgetProps {
	index: number
	dependent: Partial<Dependent>
	value: Partial<Columns>[] | undefined
}

interface State {
	open: boolean
	selectedRowKeys: React.Key[]
}

export type { Locations, FCP, State }
