import { WidgetProps } from '@shared/deps/form-render'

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

interface Columns {
	id: number
	fileName: string
	fileType: string
	ossUrl: string
	size: number
}

type Result = Partial<{ fileName: string; fileSize: number; url: string; oldFileName: string; uploadTime: string }>[]

export type { FCP, State, Columns, Result }
