interface FCP {
	open: boolean
	fileName: string
	ossUrl: string
	size: number
	onCancel: () => void
}

interface State {
	loading: boolean
	download: boolean
	data: Blob
}

export type { FCP, State }
