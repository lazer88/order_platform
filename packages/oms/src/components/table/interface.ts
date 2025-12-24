import { SchemaBase } from '@shared/deps/form-render'
import { BP } from './components/actions/interface'
import { TableProps } from 'antd/es/table'
import { AlertProps, AnyObject, ColumnsType, ColumnTitle } from '@shared/deps/antd'
import { DataIndex, FixedType, AlignType } from 'rc-table/es/interface'

interface FCP<RecordType = AnyObject> {
	className: string
	tabKey: string
	properties: Record<string, Partial<SchemaBase>>
	actions: Partial<{
		items: React.ReactNode | (React.ReactNode | Partial<BP>)[]
		extra: React.ReactNode
	}>
	alert: React.ReactNode | AlertProps
	table: TableProps<RecordType>
	onRequest: (params: Record<string, any>) => Promise<{ records: RecordType[]; total: number }>
}

interface Column<RecordType = AnyObject> {
	parent: string
	width: number
	fixed: FixedType
	align: AlignType
	hidden: boolean
	title: ColumnTitle<RecordType>
	dataIndex: DataIndex<RecordType>
	children: ColumnsType<RecordType>
}

interface State<RecordType = AnyObject> {
	loading: boolean
	config: Record<string, Partial<ConfigColumn>>
	records: RecordType[]
	total: number
	pagination: Partial<{ page: number; size: number }>
}

interface ConfigColumn {
	fixed: FixedType
	align: AlignType
	width: number
	hidden: boolean
	sort: number
	children: Record<string, Partial<ConfigColumn>>
}

interface ColumnsMergeConfig<RecordType = AnyObject> {
	parent: string
	columns: ColumnsType<RecordType>
	config: State['config']
	onHeaderCellResizabel: (id: string, width: number) => void
}

export type { FCP, Column, State, ColumnsMergeConfig }
