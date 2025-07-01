import { Location } from 'react-router-dom'

interface Locations extends Omit<Location, 'state'> {
    state: Partial<HistoryState> | null
}
interface SchemaConfig {
    type: string
    nodeName: string
}

interface HistoryState {
    type: string
    id: number
    processInstanceId: string
    taskId: string
    path: string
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

interface Columns { }

export type { Locations, SchemaConfig, HistoryState, State, Columns }
