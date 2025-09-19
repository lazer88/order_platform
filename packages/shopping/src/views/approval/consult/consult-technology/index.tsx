import ProductSelection from './components/product-selection';
import Other from './components/other';
import { DFCP } from '../../components/drawer-map/interface'
import { useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks';
import { useEffect, useState } from '@shared/deps/react';
import { getDetailConsult, viewTechnologicalConsult } from '@/api/consult/technical';

interface IProps extends DFCP{
    todoTasks?: any
}

const Index: React.FC<Partial<IProps>>= props => {
    const { businessKey, status, open, processInstanceId, onUpdated, VIEW_TEXT, todoTasks } = props ?? {}
    const [projectOpen, setProjectOpen] = useSetState<{ open: boolean; detailId: any, type: 'check' | 'approve' | 'receive' }>(
        {
            open: false,
            detailId: 0,
            type: "check"
        })
    const [fromApproveValue, setFromApproveValue] = useSetState<{ id: number | string, processInstanceId: string}>(
        {
            id: 0,
            processInstanceId: ''
        }
    )
    const [consultType, setConsultType] = useState<string | number>('')
    useEffect(() => {
        console.log(open, processInstanceId, businessKey);
        setFromApproveValue({
            id: 0,
            processInstanceId: ''
        })
        if (open && processInstanceId && businessKey) {
            getDetailConsult(businessKey).then(({ data }) => {
                console.log(data?.consultTechnology?.consultType);

                setConsultType(data?.consultType)
                if (open && processInstanceId) {
                    setProjectOpen({
                        open: open === true ? true : false,
                        detailId: businessKey,
                        type: VIEW_TEXT === '查看表单' ? 'check' : 'approve'
                    })
                    setFromApproveValue({
                        id: businessKey,
                        processInstanceId: processInstanceId
                    })
                }
            })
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
            {
                consultType === 1 && projectOpen?.open &&
                onUpdated && <ProductSelection
                    projectOpen={projectOpen}
                    setProjectOpen={setProjectOpen}
                    onReset={onUpdated}
                    fromApproveValue={fromApproveValue}
                    todoTasks={todoTasks}
                ></ProductSelection>
            }
            {
                consultType === 2 && projectOpen?.open &&
                onUpdated && <Other
                    todoTasks={todoTasks}
                    otherDrawer={{
                        open: open,
                        type: VIEW_TEXT === '查看表单' ? 1 : 2,
                        state: {
                            id: businessKey ? Number(businessKey) : 1,
                            processInstanceId: processInstanceId,
                            showType: VIEW_TEXT === '查看表单' ? 'check' : 'approve',
                            consultType: consultType
                        },
                    }}
                    setOtherDrawer={setProjectOpen}
                    state={{
                        id: businessKey ? Number(businessKey) : 1,
                        processInstanceId: processInstanceId,
                        showType: VIEW_TEXT === '查看表单' ? 'check' : 'approve',
                        consultType: consultType
                    }}
                    getPageList={onUpdated}></Other>
            }

        </>
    )
}

export default Index