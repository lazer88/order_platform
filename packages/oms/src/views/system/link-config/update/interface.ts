interface FCP {
	id: number
	version: number
}

interface State {
	loading: boolean
	linkInfo?: object
	linkNodes: any[]
}

export type { FCP, State }
