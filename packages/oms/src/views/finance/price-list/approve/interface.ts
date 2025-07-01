import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

interface ICustomerTable {
	channelOutletsId: number
	channelOutletsName: string
	id: number
}

export type { PContextProps, ICustomerTable }
