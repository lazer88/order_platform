import React from '@shared/deps/react'
import { TableProps } from '@shared/deps/antd'
import { BUSINESS_CLASSIFICATION } from '@/interface/purchase-list'

interface TabsItemProps extends TableProps<Partial<Columns>> {
	type: TABS_KEY
	selectedRowKeys?: React.Key[]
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
	priceType: number
	priceId: number
	priceList: Partial<Price>[]
	commodityMajorPicture: string
	attribute: number
	productLineValue: string
	isCustomizable: boolean
	isMonthPlanModel: boolean
	isPriceVisible: boolean
	isAddedGroup: string
	applicationDimension: number
	num: number
	productionCodeId: number
	specificationList: Partial<Speci>[]
	commodityRowKey: number // 无唯一标识、添加自增ID
	businessClassification: BUSINESS_CLASSIFICATION
}

interface Price {
	id: number
	name: string
	price: string
	type: number
	priceRelationId: number
}

interface Speci {
	displayName: string
	isAddedGroup: boolean
	productionCode: string
	productionCodeId: number
	price: string
	priceId: number
	priceList: Partial<Price>[]
	propertyList: Partial<Property>[]
}

interface Property {
	propertyName: string
	propertyValue: string
}

interface ColumnsProps {
	type: TABS_KEY
	Operate: React.FC<Partial<IFCP>>
	Commodity: React.FC<Partial<IFCP>>
	NumUpdate: React.FC<Partial<IFCP>>
	PriceRender: React.FC<Partial<IFCP>>
}

enum TABS_KEY {
	STANDARD = '1',
	NON_STANDARD = '2',
	SECOND = '3'
}

interface IFCP extends Partial<Columns> {
	elementStatus: TABS_KEY
	index: number
}

export { TABS_KEY }

export type { TabsItemProps, Columns, Speci, Property, Price, ColumnsProps, IFCP }
