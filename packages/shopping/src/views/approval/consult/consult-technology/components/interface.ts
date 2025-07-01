import type { FCP as AFCP } from '@/components/approval'
import { SetState } from 'ahooks/es/useSetState'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

export type { PContextProps }