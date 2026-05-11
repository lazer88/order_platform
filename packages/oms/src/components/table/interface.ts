import { Location as LocationType } from 'react-router-dom'
import { SchemaBase } from '@shared/deps/form-render'
import { BP } from './components/actions/interface'
import { AlertProps, AnyObject } from '@shared/deps/antd'
import { SearchRef } from './components/search'
import { ActionsRef } from './components/actions'
import { TableProps } from './components/configurable'
import type { Reference } from 'rc-table'
import { RefObject } from '@shared/deps/react'

interface Location extends LocationType {
	state: Partial<History> | null
}

interface History {
	[tabKey: string]: Partial<{
		fold: boolean
		formData: object
		actions: object
		pagination: Partial<{ page: number; size: number }>
		params: object
	}>
}

interface FCP<RecordType = AnyObject> {
	className: string
	tabKey: string
	properties: Record<string, Partial<SchemaBase>>
	actions: Partial<{ items: React.ReactNode | (React.ReactNode | Partial<BP>)[]; extra: React.ReactNode }>
	alert: React.ReactNode | AlertProps
	table: TableProps<RecordType>
	onRequest: (params: Record<string, any>) => Promise<{ records: RecordType[]; total: number }>
}

interface State<RecordType = AnyObject> {
	loading: boolean
	records: RecordType[]
	total: number
	pagination: Partial<{ page: number; size: number }>
}

interface TableReference {
	searchRef: RefObject<SearchRef>
	actionsRef: RefObject<ActionsRef>
	tableRef: RefObject<Reference>
	init: () => void
}

export type { Location, History, FCP, State, TableReference }
