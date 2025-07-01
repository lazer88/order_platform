interface FCP {
	type: number
	open: boolean
	id?: number
	onClose: () => void
	onUpdatePage: () => void
}

export type { FCP }
