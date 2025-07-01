import { ColumnTitle } from 'antd/es/table/interface'
import { TableConfigColumns } from '../../interface'

interface FCP<RecordType extends object = any> {
	title: ColumnTitle<RecordType>
	value: Partial<TableConfigColumns>[]
	onChange: (value: Partial<TableConfigColumns>[]) => void
}

interface State {
	open: boolean
	columns: Partial<TableConfigColumns>[]
}

export type { FCP, State }
