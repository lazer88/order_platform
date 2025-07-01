import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	id: number
	processKey: string
	processName: string
	processDefinitionId: string
	processInstanceId: string
	processInstanceName: string
	businessKey: string
	status: number
	sponsor: number
	sponsorName: string
	createdTime: number
	'data-insp-path': string
}

interface State {
	values: Record<string, any>
}

interface DownloadConfig {
	tabs: string
	id: number
	fileId: number
	fileName: string
}

export type { Locations, State, DownloadConfig }
