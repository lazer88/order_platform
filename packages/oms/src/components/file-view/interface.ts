interface FCP {
	value: Partial<Columns> | Partial<Columns>[]
	onClose: (key: React.Key) => void
}

interface Columns {
	id: number
	fileName: string
	fileType: string
	ossUrl: string
	size: number
}

export type { FCP, Columns }
