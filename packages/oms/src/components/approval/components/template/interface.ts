import { Schema } from '@/components/form-render'
import { State } from '../../interface'

interface FCP {
	state?: Partial<State>
	preview?: boolean
	formKey?: string
	needToAppointNextNodeAssignee?: boolean
	assignOrg?: number
	assignPost?: number
	conditionExpressionMap?: Record<string, string>
	variablesMap?: Record<string, any>
	onAsyncEffect?: (config: AsyncEffectConfig) => void
}

interface AsyncEffectConfig {
	options?: ({ label?: string; value: number } & Columns)[]
}

interface ForwardedRef {
	updateConfig: () => Promise<void>
}

interface Columns {
	id?: React.Key
	name?: string
	type: number
	isUploadFile?: boolean
	approvalCommentIsRequired?: boolean
	defaultApprovalComments?: string
	uploadFileIsRequired?: boolean
}

type SchemaHandler = (config: { formKey?: string; needToAppointNextNodeAssignee?: boolean }) => Schema

export type { FCP, AsyncEffectConfig, ForwardedRef, Columns, SchemaHandler }
