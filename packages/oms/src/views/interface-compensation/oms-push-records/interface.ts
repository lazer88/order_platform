import React from '@shared/deps/react'
import type { Location as Locations } from 'react-router-dom'

interface Location extends Locations {
	state: {
		formData?: object
		params?: { page: number; size: number; date?: string[] }
		pagination?: { page: number; size: number }
		selectedRowKeys?: React.Key[]
		eventStatus?: number
	} | null
}

type DP = Record<string, { label: string; value: string | number; status?: 'success' | 'error' | 'default' }[]>

interface State {
	loading: boolean
	data: Columns[]
	total: number
	pagination: { page: number; size: number }
	selectedRowKeys: React.Key[]
	eventStatus: number
	seeError: {
		open: boolean
		log: string
	}
}

interface Columns {
	id: number
	retryResult: number
	eventType: number
	orderDeliveryInfoId: number
	pushResult: number
}

interface IPushResponse {
	isRetrySuccess: boolean
	orderPushFailDataVOList: IOrderPushFailDataVOListItem[]
}
interface IOrderPushFailDataVOListItem {
	deliveryStatus: number
	orderDeliveryInfoCode: string
}

export type { Location, DP, State, Columns, IPushResponse, IOrderPushFailDataVOListItem }
