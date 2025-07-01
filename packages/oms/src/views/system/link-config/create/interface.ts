import { Location } from 'react-router-dom'

interface Locations extends Location {
	state: HistoryState | null
}

interface HistoryState {
	type?: 'create' | 'update'
}

interface CLCP {
	status: 'create' | 'update'
	loading: boolean
	linkInfo: LinkInfo
	linkNodes: any[]
}

interface Condition {
	fieldCode: string
	fieldValue: string
}

interface LinkInfo {
	linkVersionId?: number
	useConditions?: number
	orderType?: number
	productLine?: number
}

type DictProps =
	| (Record<string, Record<string, string> | null> & {
			map: Record<string, { label: string; value: number }[] | null> | null
	  })
	| null

export type { Locations, HistoryState, CLCP, Condition, DictProps }
