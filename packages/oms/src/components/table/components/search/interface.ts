import { SchemaBase } from '@shared/deps/form-render'

interface FCP {
	loading: boolean
	column: number
	properties: Record<string, Partial<SchemaBase>>
	history: Partial<{ fold: boolean; formData: object }>
	onReset: () => void
	onSearch: (values: Record<string, any>) => void
	onMount: () => void
	onHistory: (value: object) => void
}

export type { FCP }
