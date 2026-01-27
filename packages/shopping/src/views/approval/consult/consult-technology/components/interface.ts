import type { FCP as AFCP } from '@/views/approval/consult/consult-technology/components/approval/interface'
import { SetState } from '@shared/deps/ahooks'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

export type { PContextProps }