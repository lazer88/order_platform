import { ColumnsType } from 'antd/es/table'
import { Columns } from './download-manager/interface'

interface State {
	records: Partial<Columns>[]
}

type ColumnsMerge = (options: Partial<{ actions: React.FC<Partial<Columns>> }>) => ColumnsType<Partial<Columns>>

export type { Columns, State, ColumnsMerge }
