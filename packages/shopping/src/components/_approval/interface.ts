import { IResponseData } from '@/interface/api'
import { CSSProperties } from '@shared/deps/react'

interface FCP {
	id?: string
	loading?: boolean
	toClosePath?: string
	isApprovalConfig?: boolean
	labelWidth?: number
	scrollBarStyle?: CSSProperties
	taskHandlerRequest?: (data: object) => Promise<IResponseData<any>>
	onAsyncState?: (value?: State) => void
	externalSubmit?: Function
}

interface SchemaConfig {
	labelWidth?: number
	formKey: string
	taskKey: string
	businessType?: string
	needToAppointNextNodeAssignee: boolean
}

interface State {
	taskId: string
	taskKey: string
	taskName: string
	formKey: string
	businessType?: string
	needToAppointNextNodeAssignee: boolean
	taskList?: Columns[]
	processInstanceId?: string,
}

interface Columns {
	id: number
}

export type { FCP, SchemaConfig, State, Columns }
