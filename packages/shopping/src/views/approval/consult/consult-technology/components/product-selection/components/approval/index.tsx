// import Approval from '@/views/consult/components/approval'
import { useSetState } from 'ahooks'
import { SetState } from 'ahooks/es/useSetState'
import type { FCP as AFCP } from '@/components/approval'
import Approval from '../../../approval'
import Children from '../../children'
import { useEffect } from 'react'

interface PContextProps extends AFCP {
	onUpdateConfig: SetState<Partial<PContextProps>>
}

type IProps = {
    modalData: { 
        // open: boolean 
        id: number | string
        processInstanceId: string | undefined
        type: 'check' | 'approve' | 'receive' 
        todoTasks?: any
    }
    setModalData: SetState<{
        open: boolean
    }>,
    onReset: () => void
}

export default function Index ({
    modalData,
    setModalData,
    onReset
} : IProps) {
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    useEffect(() => {
        console.log('dfjaldsfkalfd');
        
    }, [])
    return(
        <>
            {modalData?.id && <Approval 
                {...config} 
                drawerState={{
                    id: modalData?.id ? Number(modalData?.id) : 0,
                    processInstanceId: modalData?.processInstanceId,
                    showType: modalData?.type === 'check' ? 'see' : modalData?.type,
                    todoTasks: modalData?.todoTasks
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
                    setProjectOpen={setModalData}
                />
            </Approval>}
        </>
    )
}