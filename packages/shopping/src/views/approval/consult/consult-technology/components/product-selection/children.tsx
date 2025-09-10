import { AContext } from '../approval'
import { commodityPageForConsultOrderV2, commodityPageForConsultOrderV3} from "@/api/consult/technical"
import { SetState } from '@shared/deps/ahooks'
import { queryTaskFormFieldPermission } from "@/api/order"

import TechChildren from '@shared/src/views/consult-technology/product-selection/children'
import { PContextProps } from '@shared/src/views/consult-technology/product-selection/interface'

interface Item {
    key: string;
    name: string;
    age?: number;
    address: string;
}

interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean;
    dataIndex: string;
    title: any;
    inputType: 'number' | 'text';
    record: Item;
    index: number;
}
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
        id?: number | string
    }>,
}

export enum REPLY_TYPE {
    /**核价物料信息vo*/
    PRICINGREPLIES = 'technologyReplyPricingDTOS',
}

export default function Index(props: IProps) {
    return <TechChildren
        {...props} AContext={AContext}
        queryTaskFormFieldPermission={queryTaskFormFieldPermission}
        commodityPageForConsultOrderV2={commodityPageForConsultOrderV2}
        commodityPageForConsultOrderV3={commodityPageForConsultOrderV3}
    />
}

