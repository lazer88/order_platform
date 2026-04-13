interface FCP {
	open: boolean
	fileName: string
	fileUrl: string
	ossUrl: string
	blob: File
	size: number
	onCancel: () => void
}

interface State {
	loading: boolean
	download: boolean
	data: ArrayBuffer | undefined
	uploadFileName: string
	key: number
}

export type { FCP, State }
