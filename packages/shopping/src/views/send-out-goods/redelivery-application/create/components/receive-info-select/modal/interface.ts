import React from '@shared/deps/react'
import { DELIVERY_TYPE, INFO_UPDATE_STATUS, STATUS } from './config'
import { ModalProps } from '@shared/deps/antd'
import { Dependent } from '../../order-redelivery-apply-list/interface'

interface FCP extends ModalProps {
	id: number
	view: boolean
	dependent: Partial<Dependent<Partial<Columns>>>
	onUpdate: (value?: Partial<Columns>, status?: INFO_UPDATE_STATUS) => void
}

interface RFP {
	init: (type: DELIVERY_TYPE) => Promise<Partial<Columns> | undefined>
}

interface State {
	type: DELIVERY_TYPE
	id: number
	loading: boolean
	status: STATUS
	list: Partial<Columns>[]
	submit: boolean
	selectedRowKeys: React.Key[]
	sameCityCodes: number[][]
}

interface Columns extends General {
	areaCode: number
	areaName: string
	detailedAddress: string
	consigneeName: string
	consigneePhoneNumber: string
	idCardNumber: string
	licensePlateNumber: string
	deliveryType: DELIVERY_TYPE
	warehouseCode: string
}

interface General {
	id: number
	isDefault: 0 | 1
	provinceName: string
	provinceCode: number
	cityName: string
	cityCode: number
	townCode: number
	townName: string
	addressType: number
}

interface ConstructionSite extends General {
	name: string
	mobilePhone: string
	idCardNumber: string
	downtownName: string
	downtownCode: number
	detailAddress: string
}

interface SelfPickupColumns {
	id: number
	name: string
	mobilePhone: string
	idCardNumber: string
	licensePlateNumber: string
	isDefault: 0 | 1
}

interface ColumnsHandlerProps {
	id: number
	type: DELIVERY_TYPE
	view: boolean
	actions: React.FC<Partial<Columns>>
}

interface CONSIGNEE_INFO_CACHE_PROPS {
	status: 'wait'
	callbacks: ((data: Partial<Columns>[]) => void)[]
}

interface CityDifferentProps {
	deliveryType: DELIVERY_TYPE
	multiplePlacesUnload: number
	cityCodes: (number | undefined)[]
	sameCityCodes: number[][]
}

export type {
	FCP,
	RFP,
	State,
	Columns,
	ConstructionSite,
	SelfPickupColumns,
	ColumnsHandlerProps,
	CONSIGNEE_INFO_CACHE_PROPS,
	CityDifferentProps
}
