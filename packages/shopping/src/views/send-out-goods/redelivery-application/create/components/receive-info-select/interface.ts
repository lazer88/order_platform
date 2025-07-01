import { WidgetProps } from '@/components/form-render'
import { Columns } from './modal/interface'
import { Dependent } from '../order-redelivery-apply-list/interface'

interface FCP extends WidgetProps {
	dependent: Partial<Dependent>
	value: Partial<Columns>
}

interface State {
	view: boolean
	open: boolean
	loading: boolean
}

export type { FCP, State, Columns }
