import { STATUS } from './config'
import { Location as LocationType } from 'react-router-dom'

interface Location extends LocationType {
	state: Partial<History> | null
}

interface History {
	id: number
	status: number
}

interface State {
	loading: boolean
	record: Partial<Columns>
	preview: Partial<Record<string, Partial<Preview>>>
}

interface Columns {
	id: number
	title: string
	code: string
	status: STATUS
	releaseTime: number
	content: string
	files: Partial<{ id: number; name: string; ossUrl: string }>[]
}

interface Preview {
	open: boolean
	disabled: boolean
	size: number
}

export type { Location, State }
