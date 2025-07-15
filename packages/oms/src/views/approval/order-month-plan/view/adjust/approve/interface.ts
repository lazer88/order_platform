import { SetState } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

export type { PContextProps }
