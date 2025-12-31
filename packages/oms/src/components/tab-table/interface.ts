import { TableProps, TableReference } from '@/components/table'
import { AnyObject } from '@shared/deps/antd'
import { RefObject } from 'react'

interface FCP<RecordType = AnyObject> {
	items: Partial<Tab<RecordType>>[]
	onChange: (key: string) => void
}

interface Tab<RecordType = AnyObject> extends TableProps<RecordType> {
	ref: RefObject<TableReference>
	title: React.ReactNode
	key: string
}

export type { FCP, Tab }
