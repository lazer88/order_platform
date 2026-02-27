import { IResponseData } from "@/interface/api"
import { DrawerProps } from "@shared/deps/antd"
import type { FCP as AFCP } from '@/components/approval'
import { SetState } from "@shared/deps/ahooks"

type Columns = {
    consultProcessInstanceIdList?: any
    processInstanceIdList?: any
    consultInnerProcessInstanceId?: string | undefined
    consultProcessInstanceId?: any
    consultId: number
    consultType: number | undefined
    status: number
    processInstanceId: any
    consultProjectId: any
    id: number
    enterSkuStageTime: number
    createdTime?: number
    statusActionList: string[]
    todoTasks?: {
        assignee: number | undefined
        assigneeName: string
        processInstanceId: string
        taskId: string
    }[]
}
export type TShowType = {
    id: number
    processInstanceId?: string
    showType: string
    consultType?: number
    status?: number
    apiFn?: (data: any) => Promise<IResponseData<any>>
    showApproveRecord?: boolean
    consultProjectId?: number
    system?: 'ordering' | 'oms'
}
export interface MyDrawerProps extends DrawerProps {
    type: number
    state: TShowType //showType =see 是查看，receive是接单， approval 是审批
    loading?: boolean
    statusActionList?: string[]
}
export interface PContextProps extends AFCP {
    onUpdateConfig: SetState<Partial<PContextProps>>
}
export type { Columns }