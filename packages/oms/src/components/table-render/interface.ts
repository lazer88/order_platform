import { TableProps, TableHistory } from './table/interface'
import { TabsProps } from './tabs'

interface History extends TableHistory {
	tabKey: string
	tab: Record<string, Partial<TableHistory>>
}

interface FCP extends Omit<Partial<TableProps>, 'history' | 'setHistory'> {
	tabs: Partial<TabsProps>
}

export type { History, TabsProps, FCP }
