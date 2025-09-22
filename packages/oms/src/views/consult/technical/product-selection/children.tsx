
import { AContext } from '@/views/consult/components/approval'
import { queryTaskFormFieldPermission } from "@/api/order-management/order/approve"
import { SetState } from '@shared/deps/ahooks'
import TechChildren from '@shared/src/views/consult-technology/product-selection/children'
import { commodityPageForConsultOrderV2, commodityPageForConsultOrderV3 } from "@/api/consult/order"
import { PContextProps } from '@shared/src/views/consult-technology/product-selection/interface'

interface IProps {
    onUpdateConfig: SetState<Partial<PContextProps>>
    openType: 'check' | 'approve' | 'receive'
    detail: { id: number | string }
    state: {
        id: number | string
        processInstanceId?: string
    }
    onReset: () => void
    setProjectOpen: SetState<{
        open: boolean
    }>
    source?: string
}

export default function Index(props: IProps) {
    return <TechChildren
        {...props} AContext={AContext}
        queryTaskFormFieldPermission={queryTaskFormFieldPermission}
        commodityPageForConsultOrderV2={commodityPageForConsultOrderV2}
        commodityPageForConsultOrderV3={commodityPageForConsultOrderV3}
    />
}
