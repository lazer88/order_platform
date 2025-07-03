import { SortOrder } from 'antd/es/table/interface'
import { FRProps, FormInstance, SchemaBase } from '@/components/form-render'
import { AlertProps, ButtonProps } from '@shared/deps/antd'
import type { Reference } from 'rc-table'
import { SetState } from '@shared/deps/ahooks'
import { TableConfigProps } from '@/components/table-config'
import React from '@shared/deps/react'
import { AnyObject } from 'antd/es/_util/type'

interface TableHistory {
	fold: boolean
	formData: object
	actions: object
	pagination: Pagination
	params: object
	field: Field
	order: SortOrder
}

interface TableRest<RecordType = AnyObject> {
	records: Partial<RecordType>[]
	total: number
}

interface TableProps<RecordType extends object = any> extends TableConfigProps<RecordType> {
	type: 'table' | 'tab'
	history: Partial<TableHistory>
	query: Partial<QueryProps>
	actions: Actions
	dependencies: React.ReactNode
	alert: React.ReactNode | AlertProps
	setHistory: SetState<Partial<TableHistory>>
	onRequest: (value: object) => Promise<Partial<TableRest<RecordType>>>
}

interface QueryProps extends Omit<FRProps, 'schema'> {
	properties: SchemaBase['properties']
}

type Actions = React.ReactNode | (ActionButtonProps | React.ReactNode)[]
type ActionButtonProps = ButtonProps & { text: string; src: string }

interface State {
	loading: boolean
	records: any[]
	total: number
	formActionSpan: number
}

interface TableRefProps extends Partial<FormInstance> {
	itemsRef: React.RefObject<TableRefProps>[]
	tableRef: React.RefObject<Reference>
	total: number
	tableInit: (parentParams?: object) => Promise<void>
	getParams: () => any
}

interface TableContextProps extends TableRefProps {
	foldSize: { width: number; height: number } | null
}

interface Pagination {
	page: number
	size: number
}

type Field = React.Key | readonly React.Key[]

export type { TableHistory, TableProps, TableRest, Actions, ActionButtonProps, State, TableRefProps, TableContextProps }
