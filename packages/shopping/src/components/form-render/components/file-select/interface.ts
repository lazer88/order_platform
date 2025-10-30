import { WidgetProps } from '@shared/deps/form-render'
import { Columns } from '@/components/file-view/interface'

interface FCP extends Omit<WidgetProps, 'value'> {
	value: Partial<Columns> | Partial<Columns>[]
	accept: string
	maxSize: number // 单位为MB
	multiple: boolean
	maxCount: number
	assistant: boolean
	addonAfter: React.ReactNode
	onChange: (value?: Partial<Columns> | Partial<Columns>[]) => void
}

interface State {
	open: boolean
}

type Result = Partial<{ fileName: string; fileSize: number; url: string; oldFileName: string; uploadTime: string }>[]

export type { FCP, State, Columns, Result }
