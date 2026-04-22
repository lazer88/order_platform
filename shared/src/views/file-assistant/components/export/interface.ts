import { ColumnsType } from '@shared/deps/antd'
import { STATUS } from './config'

interface State {
	loading: boolean
	records: Partial<Columns>[]
	total: number
	pagination: Partial<{ page: number; size: number }>
	deleteConfirm: Partial<{
		open: boolean
		record: Partial<Columns>
	}>
}

interface Columns {
	id: number
	name: string
	handleTime: string
	size: number
	status: STATUS
	ossUrl: string
	isDeleted: boolean
	createdTime: string
	createdBy: string
}

interface ColumnsMergeConfig {
	actions: React.FC<Partial<Columns>>
}

type ColumnsMerge = (config: Partial<ColumnsMergeConfig>) => ColumnsType<Partial<Columns>>

export type { State, Columns, ColumnsMerge }
