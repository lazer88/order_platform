interface FCP {
	tabs: string
}

type TabInfo = Record<
	string,
	{
		formData?: object
		pagination?: {
			page: number
			size: number
		}
	}
>

interface HistoreState {
	tabs?: string
	info?: TabInfo
	params?: object
}

interface Columns {
	id: number
	actionList?: string[]
	contractNo: string
	contractName: string
	processInstanceName: string
	createdTime: number
}

interface ColumnsConfig {
	tabs: string
	Operate: React.FC<Columns & { tabKey: string }>
}

interface State {
	loading: boolean
	list: Columns[]
	total: number
	pagination: {
		page: number
		size: number
	}
	seeInfo: {
		open: boolean
		id: number
	}
}

export type { FCP, HistoreState, ColumnsConfig, Columns, State }
