import React from '@shared/deps/react'
import type { AnyObject, ColumnGroupType, TableProps, ColumnType as AntdColumnType } from '@shared/deps/antd'
import { EXPAND_COLUMN, Reference, Summary } from 'rc-table'
import { SELECTION_ALL, SELECTION_COLUMN, SELECTION_INVERT, SELECTION_NONE } from 'antd/es/table/hooks/useSelection'
import { SummaryProps } from './components/summary/interface'
import Column from 'antd/es/table/Column'
import ColumnGroup from 'antd/es/table/ColumnGroup'

interface TableConfigProps<RecordType = AnyObject> extends Omit<TableProps<RecordType>, 'summary' | 'columns'> {
	tableId: string
	showResizableTitle: boolean
	columns: ColumnsType<RecordType>
	summary: SummaryProps<RecordType>
}

interface ColumnType<RecordType = AnyObject> extends AntdColumnType<RecordType> {
	required?: boolean
	/** 表头拖拽最小宽度，未传时 ResizableTitle 使用默认 70 */
	minWidth?: number
	/** 表头拖拽最大宽度，未传时 ResizableTitle 使用默认 500 */
	maxWidth?: number
}

type ColumnsType<RecordType = AnyObject> = (ColumnGroupType<RecordType> | ColumnType<RecordType>)[]

interface TableContextProps {
	onTitleResize: (paths: string[], width: number) => void
	onTitleResizeStop: (differ: number) => void
}

interface State {
	open: boolean
	loading: boolean
	submit: boolean
	tableConfigColumns: Partial<TableConfigColumns>[]
	tableConfigScrollX?: number
}

interface TableConfigColumns<RecordType = AnyObject> {
	id: number
	code: string
	title: string
	show: boolean
	width: number
	originalWidth: number
	align: ColumnType<RecordType>['align']
	fixed: ColumnType<RecordType>['fixed']
	required: boolean
	sort: number
	items: Partial<TableConfigColumns>[]
}

type RefTable = <RecordType = AnyObject>(
	props: React.PropsWithChildren<Partial<TableConfigProps<RecordType>>> & React.RefAttributes<Reference>
) => React.ReactElement

type ForwardTable = RefTable & {
	displayName?: string
	SELECTION_COLUMN: typeof SELECTION_COLUMN
	EXPAND_COLUMN: typeof EXPAND_COLUMN
	SELECTION_ALL: typeof SELECTION_ALL
	SELECTION_INVERT: typeof SELECTION_INVERT
	SELECTION_NONE: typeof SELECTION_NONE
	Column: typeof Column
	ColumnGroup: typeof ColumnGroup
	Summary: typeof Summary
}

export type {
	TableConfigProps,
	State,
	TableConfigColumns,
	SummaryProps,
	TableContextProps,
	RefTable,
	ForwardTable,
	ColumnsType
}
