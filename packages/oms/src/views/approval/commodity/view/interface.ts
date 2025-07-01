import { Location } from 'react-router-dom'

interface Locations extends Omit<Location, 'state'> {
	state: Partial<HistoryState> | null
}
interface SchemaConfig {
	type: string
	nodeName: string
}
interface State {
    loading: boolean
    data: object
    tasKState?: {
        taskName?: string
        taskId?: string
    }
    submit: boolean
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



interface Columns {}

export type { Locations, SchemaConfig, HistoryState, State, Columns }
