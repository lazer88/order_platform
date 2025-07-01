import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}
interface OrderConfigType {
	editableFieldTags: string[]
	visibleFieldTags: string[]
	showContractInfo: string[]
}


type getDasicInfoType = (visibleFieldTags: string[], isContract: boolean) => Record<string, string>[]

export type { PContextProps, OrderConfigType, getDasicInfoType }
