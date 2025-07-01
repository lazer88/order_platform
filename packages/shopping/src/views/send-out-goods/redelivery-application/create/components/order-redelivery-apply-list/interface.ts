import { WidgetProps } from '@/components/form-render'
import { Columns as ConsigneeInfo } from '../receive-info-select/modal/interface'
import { Columns as CommodityInfo } from '../commodity-select/modal/interface'
import { DELIVERY_TYPE } from '../receive-info-select/modal/config'

interface FCP extends WidgetProps {
	value: Partial<Values>[] | undefined
}

interface Values {
	orderConsigneeInfoDTO: Partial<ConsigneeInfo>
	redevelopmentPlanItemList: Partial<CommodityInfo>[]
}

interface Dependent<T = any> {
	index: number
	parent: Partial<Values>[]
	value: T
	deliveryType: DELIVERY_TYPE
	multiplePlacesUnload: number
}

export type { FCP, Values, Dependent }
