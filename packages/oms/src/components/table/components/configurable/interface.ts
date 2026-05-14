import { AnyObject, TableProps, ColumnType } from '@shared/deps/antd'

interface FCP<RecordType = AnyObject> extends Omit<TableProps<RecordType>, 'columns'> {
	tabKey?: string
	columns: ColumnsType<RecordType>
}

interface State {
	open: boolean
	version: number
	loading: boolean
	submit: boolean
	config: Record<string, Partial<Column>>
}

interface Column<RecordType = AnyObject> extends ColumnType<RecordType> {
	defaultWidth: number
	required: boolean
	sort: number
}

interface ColumnGroupType<RecordType = AnyObject> extends Omit<Column<RecordType>, 'dataIndex'> {
	children: ColumnsType<RecordType>
}

type ColumnsType<RecordType = AnyObject> = (ColumnGroupType<RecordType> | ColumnType<RecordType>)[]

interface ColumnsMergeConfig<RecordType = AnyObject> {
	columns: ColumnsType<RecordType>
	config: Record<string, Partial<Column>>
	resize: (id: string, width: number) => void
	stop: () => void
}

export type { FCP, State, Column, ColumnsType, ColumnsMergeConfig }
