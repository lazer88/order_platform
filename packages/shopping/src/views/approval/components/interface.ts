import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: Partial<HistoryState> | null
}

interface HistoryState {
	id: number
	processKey: string
	processName: string
	processInstanceName: string
	processInstanceId: string
	businessKey: string
	status: number
	sponsor: number
	path: string
	businessSector: string
	myCreated: string
}

export type { Locations, HistoryState }
