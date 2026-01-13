interface FCP {
	cellId: string
	width: number
	minWidth: number
	maxWidth: number
	style: React.CSSProperties
	resize: (cellId: string, width: number) => void
	stop: () => void
}

export type { FCP }
