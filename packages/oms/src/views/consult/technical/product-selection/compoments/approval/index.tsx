import Approval from '@/views/consult/components/approval'
import { useSetState } from '@shared/deps/ahooks'
import { SetState } from '@shared/deps/ahooks'
import type { FCP as AFCP } from '@/components/approval'
import Children from '@/views/consult/technical/product-selection/children'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

type IProps = {
    modalData: { 
        // open: boolean 
        id: number | string
        processInstanceId: string | undefined
        type: 'check' | 'approve' | 'receive' 
    }
    setModalData: SetState<{
        open: boolean
    }>,
    onReset: () => void
    source?: string
}

export default function Index ({
    modalData,
    setModalData,
    onReset,
    source
} : IProps) {
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    return (
        <>
            <Approval 
                {...config} 
                drawerState={{
                    id: modalData?.id ? Number(modalData?.id) : 0,
                    processInstanceId: modalData?.processInstanceId,
                    showType: modalData?.type === 'check' ? 'see' : modalData?.type
                }}
            >
                <Children
                    openType={modalData?.type}
                    onUpdateConfig={setConfig}
                    detail={{ id: modalData?.id }}
                    onReset={onReset}
                    state={{
                        id: modalData?.id,
                        processInstanceId: modalData?.processInstanceId
                    }}
                    source={source}
                    setProjectOpen={setModalData}
                />
            </Approval>
        </>
    )
}