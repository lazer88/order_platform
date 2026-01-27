import { DFCP } from '../../components/drawer-map/interface'
import { useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks';
import { useEffect } from '@shared/deps/react';
import { Columns } from '@/views/consult/consult-commercial-tools/config'
import ProductSelection from '@/views/consult/consult-commercial-tools/see'

const Index: React.FC<DFCP> = props => {
    const { businessKey, status, open, processInstanceId, onUpdated, VIEW_TEXT } = props ?? {}
    const [projectOpen, setProjectOpen] = useSetState<{ open: boolean; detailId: Columns | null, type: 'check' | 'approve' | 'receive' }>(
        {
            open: false,
            detailId: null,
            type: "check"
        })
    const [fromApproveValue, setFromApproveValue] = useSetState<{ id: number | string, processInstanceId: string}>(
        {
            id: 0,
            processInstanceId: ''
        }
    )
    useEffect(() => {
        if (open && processInstanceId && businessKey) {
                if (open && processInstanceId) {
                    setProjectOpen({
                        open: open === true ? true : false,
                        detailId: {
                            id: businessKey ? Number(businessKey) : 0,
                            processInstanceId: processInstanceId,
                        },
                        type: VIEW_TEXT === '查看表单' ? 'check' : 'approve'
                    }) 
                    setFromApproveValue({
                        id: businessKey,
                        processInstanceId: processInstanceId
                    })
                }
        }
    }, [open, processInstanceId, businessKey])

    useUpdateLayoutEffect(() => {
        if (!projectOpen.open) {
            const event = null as unknown as React.MouseEvent
            props?.onClose?.(event)
        }
    }, [projectOpen.open])
    return (
        <>
            {projectOpen?.open &&
                <ProductSelection
                    projectOpen={projectOpen}
                    setProjectOpen={setProjectOpen}
                    onReset={onUpdated}
                    fromApproveValue={fromApproveValue}
                ></ProductSelection>
            }
            

        </>
    )
}

export default Index