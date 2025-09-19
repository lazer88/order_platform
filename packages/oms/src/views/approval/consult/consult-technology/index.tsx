import ProductSelection from '@/views/consult/technical/product-selection';
import Other from '@/views/consult/technical/other-technology/approval';
import { DFCP } from '../../components/drawer-map/interface'
import { useSetState, useUpdateLayoutEffect } from '@shared/deps/ahooks';
import { useEffect, useState } from '@shared/deps/react';
import { viewTechnologicalConsult } from '@/api/consult/technical';
import { MyDrawerProps } from '@/views/consult/consult-order/futures';
import { Columns } from '@/views/consult/technical/config'

const Index: React.FC<DFCP> = props => {
    const { businessKey, status, open, processInstanceId, onUpdated, VIEW_TEXT } = props ?? {}
    const [projectOpen, setProjectOpen] = useSetState<{ open: boolean; detailId: Columns | null, type: 'check' | 'approve' | 'receive' }>(
        {
            open: false,
            detailId: null,
            type: "check"
        })
    const [otherDrawer, setOtherDrawer] = useSetState<MyDrawerProps>({
            type: 1, // 1是查看，接单 2是审批
            state: { id: 0, showType: 'see', consultType: 0 },
            title: '查看咨询单',
            open: false,
            loading: false,
            width: 1200
        })
    const [fromApproveValue, setFromApproveValue] = useSetState<{ id: number | string, processInstanceId: string}>(
        {
            id: 0,
            processInstanceId: ''
        }
    )
    const [consultType, setConsultType] = useState<number>()
    useEffect(() => {
        if (open && processInstanceId && businessKey) {
            viewTechnologicalConsult(businessKey).then(({ data }) => {
                console.log(data?.consultTechnology?.consultType);

                setConsultType(data?.consultTechnology?.consultType)
                if (open && processInstanceId) {
                    data?.consultTechnology?.consultType === 1 ? setProjectOpen({
                        open: open === true ? true : false,
                        detailId: {
                            id: businessKey ? Number(businessKey) : 0,
                            processInstanceId: processInstanceId,
                            consultType: data?.consultTechnology?.consultType
                        },
                        type: VIEW_TEXT === '查看表单' ? 'check' : 'approve'
                    }) : 
                    setOtherDrawer({
                        open: open === true ? true : false,
                        type: VIEW_TEXT === '查看表单' ? 1 : 2,
                        state: {
                            id: businessKey ? Number(businessKey) : 1,
                            processInstanceId: processInstanceId,
                            showType: VIEW_TEXT === '查看表单' ? 'check' : 'approve',
                            consultType: data?.consultTechnology?.consultType
                        },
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

    useUpdateLayoutEffect(() => {
		if (!otherDrawer?.open) {
			const event = null as unknown as React.MouseEvent
			props?.onClose?.(event)
		}
	}, [otherDrawer?.open])


    return (
        <>
            {
                consultType === 1 && projectOpen?.open &&
                <ProductSelection
                    projectOpen={projectOpen}
                    setProjectOpen={setProjectOpen}
                    onReset={onUpdated}
                    fromApproveValue={fromApproveValue}
                ></ProductSelection>
            }
            {
                consultType === 2 && otherDrawer?.open &&
                <Other
                    otherDrawer={otherDrawer}
                    setOtherDrawer={setOtherDrawer}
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