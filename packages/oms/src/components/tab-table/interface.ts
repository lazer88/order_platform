import { FCP as TableProps } from '@/components/table/interface'
import { AnyObject } from '@shared/deps/antd'
import { RefObject } from 'react'

interface FCP<RecordType = AnyObject> {
	items: Partial<Tab<RecordType>>[]
	onChange: (key: string) => void
}

interface Tab<RecordType = AnyObject> extends TableProps<RecordType> {
	ref: RefObject<{ init: () => void }>
	title: React.ReactNode
	key: string
}

export type { FCP, Tab }
