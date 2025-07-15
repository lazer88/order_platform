import { FRProps, Schema } from '@/components/form-render'
import { ButtonProps, TabsProps } from '@shared/deps/antd'
import { Tab as TabProps } from 'rc-tabs/es/interface'
import { TableConfigProps } from '@/components/table-config'
import { TableHistory } from '../table/interface'
import { SetState } from '@shared/deps/ahooks'
import { History } from '../interface'

interface FCP extends Omit<TabsProps, 'items'> {
	tabName: string
	items: Partial<CustomTabProps>[]
	history: Partial<History>
	setHistory: SetState<Partial<History>>
}

type CustomTabProps<RecordType extends object = any> = TableConfigProps<RecordType> & Tab<RecordType>

interface Tab<RecordType> extends TabProps {
	search: Search
	actions: Actions
	dependencies: React.ReactNode
	onRequest: (value: object) => Promise<Partial<{ records: Partial<RecordType>[]; total: number }>>
}

interface Search extends Omit<FRProps, 'schema'> {
	properties: Record<string, Schema>
}

type Actions = Action[] | React.ReactNode
type Action = (ButtonProps & { type: 'html'; src: string }) | React.ReactNode

interface State {
	loading: boolean
	records: any[]
	total: number
}

export type { History, TableHistory, CustomTabProps, FCP, Tab, State }
