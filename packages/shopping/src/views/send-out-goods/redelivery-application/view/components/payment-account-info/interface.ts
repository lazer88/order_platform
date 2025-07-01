import { WidgetProps } from '@/components/form-render'

interface FCP extends WidgetProps {}

interface State {
	loading: boolean
	list: Partial<Columns>[]
	open: boolean
	selectedRowKeys: React.Key[]
}

interface Columns {
	id: number
	taxpayerName: string
	taxpayerCode: string
	address: string
	phoneNumber: string
	accountBank: string
	account: string
}

export type { FCP, State, Columns }
