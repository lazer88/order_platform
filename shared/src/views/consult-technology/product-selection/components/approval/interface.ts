import { ReactNode, RefObject } from '@shared/deps/react'
import { Location } from 'react-router-dom'
import { SetState } from '@shared/deps/ahooks'
import { ButtonProps as DefaultButtonProps } from '@shared/deps/antd'
import { FormInstance } from '@shared/deps/form-render'
import { AsyncEffectConfig } from '@/components/approval/components/template/interface'

export type TShowType = {
	id: number
	processInstanceId?: string
	showType: string
	consultType?: number
	todoTasks?: any
}

interface Locations extends Omit<Location, 'state'> {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	type: string
	id: number
	listType: number
	processInstanceId: string
	path: string
	processKey: string
}

interface FCP {
	see?: boolean
	className?: string
	cancelButtonProps?: ButtonProps
	okButtonProps?: ButtonProps
	footer?: ReactNode
	children?: ReactNode
	onAsyncEffect?: () => Promise<void>
	drawerState?: TShowType
}

interface ButtonProps extends DefaultButtonProps {
	show?: boolean
}

interface TaskInfo {
	taskName: string
	formKey: string
	taskKey: string
	taskId: string
	assignOrg: number
	assignPost: number
	processInstanceId: string
	conditionExpressionMap?: Record<string, string>
	variablesMap?: Record<string, any>
}

interface State extends Partial<TaskInfo> {
	list: Columns[]
	submit: boolean
	options: AsyncEffectConfig['options']
	drawerParams?: HistoryState
}

interface Columns {
	actionType: number
}

interface ACP extends Partial<State> {
	form: RefObject<FormInstance>
	toggle: () => void
	onAsyncInit?: () => Promise<Partial<TaskInfo> | undefined>
	onCancel?: () => void
	onSetApprovalState?: SetState<Partial<ACP>>
	onParamsHandler?: () => Promise<ParamsProps>
	onSetApprovalProps?: <K extends keyof FCP>(key: K, value: FCP[K]) => void
	onVariablesMapChange?: (values: State['variablesMap']) => void
	allowTransfer: boolean
	taskId: string
}

interface ApproveTaskProps {
	actionType: number
	content: string
	fileList: { name: string; src: string }[]
	nextNodeAssigneeList: number[]
}

interface ParamsProps {
	actionType?: number
	actionName?: string
	taskId?: string
	processInstanceId?: string
	fileList?: {
		fileName: string
		fileUrl: string
	}[]
	content?: string
	nextNodeAssigneeList?: number[]
	businessDataJson?: string
}

export type { Locations, FCP, State, TaskInfo, Columns, ACP, ApproveTaskProps, ParamsProps }
