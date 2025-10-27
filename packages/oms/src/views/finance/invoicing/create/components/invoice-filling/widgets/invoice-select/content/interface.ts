import React from 'react'
import { STATUS } from './config'

interface FCP {
	onSelect: (id: number) => void
}

interface State {
	loading: boolean
	records: Partial<Columns>[]
	drawer: Partial<{
		id: number
		open: boolean
		loading: boolean
		status: STATUS
	}>
}

interface Columns {
	id: number
	type: number
	channelOutletsId: number
	invoiceTitle: string
	taxpayerCode: string
	depositBank: number
	branchBank: string
	bankAccount: string
	registrationProvinceName: string
	registrationProvinceCode: number
	registrationCityName: string
	registrationCityCode: number
	registrationDowntownName: string
	registrationDowntownCode: number
	registrationDetailAddress: string
	registrationPhone: string
	ticketCollector: string
	contactPhone: string
	ticketCollectionProvinceName: string
	ticketCollectionProvinceCode: number
	ticketCollectionCityName: string
	ticketCollectionCityCode: number
	ticketCollectionDowntownName: string
	ticketCollectionDowntownCode: number
	ticketCollectionDetailAddress: string
	ticketCollectionMail: string
	isDefault: number
}

type ColumnsMerge = (type: number) => Partial<ColumnsType>[]

interface ColumnsType {
	title: string
	dataIndex: string
	hidden: boolean
	render(value: any, record: Partial<Columns>, index: number): React.ReactNode
}

interface FormData extends Columns {
	registrationAddress: {
		code: number[]
		details: string
	}
	ticketCollectionAddress: {
		code: number[]
		details: string
	}
}

export type { FCP, State, Columns, ColumnsMerge, FormData }
