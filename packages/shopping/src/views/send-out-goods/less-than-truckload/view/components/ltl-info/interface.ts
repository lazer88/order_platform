import { WidgetProps } from '@/components/form-render'
import { ColumnsType } from '@shared/deps/antd'

interface FCP extends WidgetProps {
	value: Partial<Columns>[]
}

interface ColumnsFactoryProps {
	id: string
}

type ColumnsHandlerProps = (config: Partial<ColumnsFactoryProps>) => ColumnsType<Partial<Columns>>

interface State {
	list: Partial<Columns>[]
}

interface Columns {
	id: number
	isSelected: boolean
}

export type { FCP, ColumnsHandlerProps, State, Columns }
