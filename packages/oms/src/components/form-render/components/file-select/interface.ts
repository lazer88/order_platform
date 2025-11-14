import { WidgetProps } from '@shared/deps/form-render'
import { OssFileColumn } from '@oms/views/file-assistant/components/upload/interface'

interface FCP extends Omit<WidgetProps, 'value'> {
	value: Partial<OssFileColumn> | Partial<OssFileColumn>[]
	accept: string
	maxSize: number // 单位为MB
	multiple: boolean
	maxCount: number
	assistant: boolean
	addonAfter: React.ReactNode
	onChange: (value?: Partial<OssFileColumn> | Partial<OssFileColumn>[]) => void
}

interface State {
	open: boolean
}

type Result = Partial<{ fileName: string; fileSize: number; url: string; oldFileName: string; uploadTime: string }>[]

export type { FCP, State, OssFileColumn, Result }
