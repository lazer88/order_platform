import { WidgetProps } from '@/components/form-render'
import { FormListFieldData } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'

interface FCP extends WidgetProps {
	value: Partial<Columns>[]
}

interface ColumnsFactoryProps {
	id: string
	logisticsCompany: LOGISTICS_COMPANY
	jdApproval: string
}

type ColumnsHandlerProps = (config: Partial<ColumnsFactoryProps>) => ColumnsType<FormListFieldData>

interface State {
	list: Partial<Columns>[]
}

interface Columns {
	id: number
	isSelected: boolean
	logisticsCompany: string
	type: string
	paymentMethod: number
}

type LOGISTICS_COMPANY = 'SF' | 'JDBJ' | undefined

export type { FCP, ColumnsHandlerProps, State, Columns, LOGISTICS_COMPANY }
