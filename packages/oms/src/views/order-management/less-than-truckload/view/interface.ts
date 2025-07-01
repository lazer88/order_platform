import { Location } from 'react-router-dom'
import { VIEW_STATUS } from './config'
import { FormInstance, WatchProperties } from '@/components/form-render'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	id: number
	businessKey: string
	status: VIEW_STATUS
	processInstanceId: string
	formData: {
		[key: string]: any
	}
}

interface FCP {
	watch: WatchProperties
	onAsyncInit: () => void
}

interface State {
	loading: boolean
	view: boolean
	uneditableFieldTags: string[]
	visibleFieldTags: string[]
	values: Record<string, any>
}

interface ViewRefProps extends FormInstance {
	uneditableFieldTags?: string[]
	visibleFieldTags?: string[]
}

export type { Locations, FCP, State, ViewRefProps }
