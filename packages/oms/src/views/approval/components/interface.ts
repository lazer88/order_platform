import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	id: number
	processKey: string
	processName: string
	processInstanceId: string
	processInstanceName: string
	businessKey: string
	businessSector: string
	status: number
	path: string
	myCreated: string
}

export type { Locations, HistoryState }
