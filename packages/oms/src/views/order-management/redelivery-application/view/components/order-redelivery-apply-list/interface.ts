import { WidgetProps } from '@/components/form-render'

interface FCP extends WidgetProps {
	value: Partial<Values>[] | undefined
}

interface Values {}

export type { FCP }
