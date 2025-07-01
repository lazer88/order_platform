import { SetState } from 'ahooks/lib/useSetState'
import { Location } from 'react-router-dom'
import { ErpDTO } from './view/interface'
import { ACTION_TYPE } from './actions'
interface Locations extends Location {
	state: Partial<HistoryState> | null
}
interface HistoryState {
	formData: Partial<FormData>
	pagination: Pagination
	params: object
}

interface State {
	loading: boolean
	data: never[]
	total: number
	pagination: Pagination
	progress: Partial<{
		open: boolean
		status: number
		processInstanceId: string
	}>
	foldSize: Partial<{ width: number; height: number }>
}

interface StateContextProps extends Partial<State> {
	setStateContext: SetState<Omit<StateContextProps, 'setStateContext'>>
}

interface FormData {
	createdTime: [string, string]
}
interface Pagination {
	page: number
	size: number
}

interface Columns {
	id: number
	status: number
	statusActionList?: ACTION_TYPE[]
	orderDeliveryInfoCodeAndIdMap?: Record<string, string>
	orderDeliveryPlanItemCodes: string[]
	processInstanceId: string
	taskName: string
	newErpCodes: string[]
	omsCodes: string[]
}

interface ProgressOptions {
	progressName: string
}

export type { Locations, HistoryState, State, StateContextProps, FormData, Pagination, Columns, ProgressOptions }
