interface State {
	view: Partial<{
		open: boolean
		detail: any
	}>
	commodity: Partial<{
		open: boolean
		detail: any
	}>
	accept: Partial<{
		open: boolean
		detail: any
	}>
}

export type { State }
