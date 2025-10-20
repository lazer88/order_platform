import { Columns } from '../interface'

interface FCP {
	value: Partial<Columns> | Partial<Columns>[]
	onClose: (key: React.Key) => void
}

export type { FCP }
