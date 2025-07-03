import type { AnyObject } from '@shared/deps/antd'
import { ColumnsType, ColumnType } from '@shared/deps/antd'

interface SummaryColumnType<RecordType = AnyObject> extends Omit<ColumnType<RecordType>, 'render' | 'key'> {
	colSpan: number
	text: React.ReactNode
	key: string
	render: (data: readonly RecordType[], index: number) => React.ReactNode
}

type SFC<RecordType = AnyObject> = (data: readonly RecordType[], columns?: ColumnsType<RecordType>) => React.ReactNode

type SummaryColumns<RecordType = AnyObject> = Partial<SummaryColumnType<RecordType>>[]

type SummaryProps<RecordType = AnyObject> = SFC<RecordType> | SummaryColumns<RecordType>

type SummaryArrayHandlerProps<RecordType = AnyObject> = (
	data: readonly RecordType[],
	columns: ColumnsType<RecordType>,
	summary: Partial<SummaryColumnType<RecordType>>[],
	rowSelection?: boolean
) => React.ReactNode

export type { SummaryArrayHandlerProps, SummaryColumnType, SummaryProps }
