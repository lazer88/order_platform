import { WidgetProps } from '@/components/form-render'
import { Columns as PaymentAccountColumns } from '../../../../redelivery-application/view/components/payment-account-info/interface'

interface FCP extends WidgetProps {
	value: Partial<Columns>[]
}

interface State {
	open: boolean
	paymentAccountList: Partial<PaymentAccountColumns>[]
}

interface Columns {
	id: number
	isSelected: boolean
}

interface ColumnsFactoryConfig {
	onView: (id: number) => void
}

export type { FCP, State, Columns, ColumnsFactoryConfig }
