import { Location } from 'react-router-dom'
import { TABS_CODE } from './config'
import { SetState } from 'ahooks/es/useSetState'
import { HistoryState as IHS } from './components/interface'
import { DFCP } from './components/drawer-map/interface'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState extends Partial<IHS> {
	formData: Partial<FormData>
	pagination: Pagination
	params: object
}

interface StateContextProps extends Partial<State> {
	firstBusinessKey: string
	setStateContext: SetState<Partial<Omit<StateContextProps, 'setStateContext'>>>
}

interface State {
	loading: boolean
	dataSource: Partial<Columns>[]
	actionsWidth: number
	total: number
	formData: Partial<FormData>
	task: Partial<{
		total: number
		businessSectorCountMap: Record<string, number>
	}>
	pagination: Pagination
	progress: Partial<{
		open: boolean
		showProgressName: boolean
		processInstanceId: string
	}>
	drawer: Partial<DFCP>
}

interface Pagination {
	page: number
	size: number
}

interface FormData {
	tabs: TABS_CODE
	businessSector: string
	status: string
	keyword: string
}

interface List {
	records: Partial<Columns>[]
	total: number
}

interface Columns {
	allowReinitiate: boolean
	businessKey: string
	createdTime: number
	endTime: number
	id: number
	processDefinitionId: string
	processInstanceId: string
	processInstanceName: string
	processKey: string
	processName: string
	sponsor: number
	sponsorName: string
	status: number
}

export type { Locations, StateContextProps, State, List, Columns }
