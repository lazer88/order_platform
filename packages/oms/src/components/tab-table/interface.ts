import { Location as LocationType } from 'react-router-dom'
import { TableProps, TableReference } from '@/components/table'
import { AnyObject } from '@shared/deps/antd'
import { RefObject } from 'react'

interface Location extends LocationType {
	state: Partial<History> | null
}

interface History {
	tabKey: string
	[tabKey: string]: any
}

interface FCP<RecordType = AnyObject> {
	items: Partial<Tab<RecordType>>[]
	onChange: (key: string) => void
}

interface Tab<RecordType = AnyObject> extends TableProps<RecordType> {
	ref: RefObject<TableReference>
	title: React.ReactNode
	key: string
}

export type { Location, History, FCP, Tab }
