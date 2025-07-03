import { ModalProps } from '@shared/deps/antd'
import React from '@shared/deps/react'

interface FCP extends ModalProps {
	disabledIds: React.Key[] // 禁用id
	disabledCodes: React.Key[]
	saleType: string
	groupId: string
	groupName: string
}

interface State {
	loading: boolean
	data: Partial<Columns>[]
	total: number
	pagination: {
		page: number
		size: number
	}
	selectQty: number
	selectedRowKeys: React.Key[]
	commodityMapping: Record<string, Partial<Columns> | undefined>
	speciSelectedRowKeys: Record<string, React.Key[]>
	speciMapping: Record<string, Record<string, Partial<Speci> | undefined> | undefined>
	submit: boolean
	fail: {
		open: boolean
		commodityList: Partial<FailCommodity>[]
	}
}

interface Columns {
	channelOutletsId: number
	commodityId: number
	commodityName: string
	categoryId: number
	categoryName: string
	commodityModel: string
	commodityCode: string
	unit: string
	stockDisplay: string
	deliveryPeriod: number
	price: string
	commodityMajorPicture: string
	attribute: number
	productLineValue: string
	isCustomizable: boolean
	isMonthPlanModel: boolean
	isPriceVisible: boolean
	isAddedGroup: string
	applicationDimension: number
	num: string
	specificationList: Partial<Speci>[]
}

interface Speci {
	displayName: string
	isAddedGroup: boolean
	productionCode: string
	productionCodeId: number
	propertyList: Partial<Property>[]
}

interface Property {
	propertyName: string
	propertyValue: string
}

interface CommoditySubmit {
	code: string
	commodityId: number
	model: string
	num: number
	productionCode: string
	productionCodeId: number
}

interface FailCommodity {
	model: string
	code: string
	commodityId: number
	productionCodeId: number
}

export type { FCP, State, Columns, Speci, Property, CommoditySubmit, FailCommodity }
