import React from '@shared/deps/react'
import { Dependent } from '../../order-redelivery-apply-list/interface'
import { DrawerProps } from '@/components/drawer'
import { ErpDTO } from '@/views/send-out-goods/redelivery-application/update/interface'
import { DELIVERY_TYPE } from '../config'

interface FCP extends DrawerProps {
	dependent: Partial<Dependent<Partial<Columns>[]>>
	onUpdate: (values?: Partial<Columns>[]) => void
}

interface State {
	loading: boolean
	fromRenderStatus: boolean
	dataSource: Partial<Columns>[]
	selectedRowKeys: React.Key[]
	selectedRows: Partial<Columns>[]
}

interface Columns {
	id: number
	code: string
	deliveryType: DELIVERY_TYPE
	deliveryMethod: string
	warehouseCode: string
	canRedevelopmentQty: number
	orderDeliveryInfoCode: string
	canApplyQty: number
	currentApplyQty: number
	initCanApplyQty: number
	updateTime: number
	originalDeliveryPlanItemId: number
	erpDTOList: Partial<ErpDTO>[]
	deliveryPlanItemStatus: number
	orderSource: number
}

export type { FCP, State, Columns }
