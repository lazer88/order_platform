import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'

export interface PContextProps extends AFCP {
    onUpdateConfig: SetState<Partial<PContextProps>>
}

export interface ICommodityDetail {}

export interface IFailReasonTable {}

