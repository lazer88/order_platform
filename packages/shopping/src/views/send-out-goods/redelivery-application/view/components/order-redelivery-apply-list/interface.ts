import { WidgetProps } from '@/components/form-render'
import { Values } from '../../../create/components/order-redelivery-apply-list/interface'

interface FCP extends WidgetProps {
	value: Partial<Values>[] | undefined
}

export type { FCP }
