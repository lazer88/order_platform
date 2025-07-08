import type { FCP as AFCP } from '@/components/approval'
import { SetState } from '@shared/deps/ahooks'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

export type { PContextProps }