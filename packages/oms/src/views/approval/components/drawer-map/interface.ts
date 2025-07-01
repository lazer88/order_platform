import { DrawerProps } from '@/components/drawer'
import { HistoryState } from '../interface'

interface DFCP extends Omit<Partial<DrawerProps & HistoryState>, 'id'> {
	VIEW_TEXT?: string
	onUpdated: () => void
}

export type { DFCP }
