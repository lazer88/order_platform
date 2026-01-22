import { useSetState } from '@shared/deps/ahooks'
import { drawerStateType } from '@/views/finance/price-apply/components/interface'
import { DFCP } from '../../components/drawer-map/interface'
import { useEffect, useState } from '@shared/deps/react'
import Drawer from "@/components/drawer"
import Approval from "@/components/approval"
import { PContextProps } from '../../finance-price-application/view/interface'
import Children from "./children"
import { viewForApproval } from '@/api/finance/apply-extension'
import { getLatestRejectTaskByInstance } from '@/api/approval'
import { CloseOutlined } from '@ant-design/icons'

const Index: React.FC<Partial<DFCP>> = props => {

    const { open, processInstanceId, onUpdated, businessKey, VIEW_TEXT } = props ?? {}

    const [extensionDrawerState, setExtensionDrawerState] = useSetState<drawerStateType>({
        id: 0,
        type: '',
        open: false,
        loading: false,
        submitLoading: false,
    })

    const [footerList, setFooterList] = useState<any>()
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    const [extensionState, setExtensionState] = useState<any>()

    useEffect(() => {
        if (open) {
            setExtensionDrawerState({ type: 'approve', open: true, id: Number(businessKey) })
            viewForApproval(Number(businessKey) ?? 0).then(async ({ data }) => {
                setExtensionState(data)
                setConfig?.({
                    processInstanceId: processInstanceId
                })
            })
        } else {
            setExtensionDrawerState({ open: false })
            onClose()
        }
    }, [open, processInstanceId])

    const onClose = () => {
        setExtensionDrawerState({ type: '', open: false, loading: false, submitLoading: false })
        const event = null as unknown as React.MouseEvent
        props?.onClose?.(event)
    }
    return (
        <div >
            <Drawer
                title={
                    <div className="header-node">
                        <span style={{ fontWeight: 'bold' }}>{'延期申请单'}</span>
                        <CloseOutlined onClick={props.onClose} />
                    </div>}
                open={extensionDrawerState.open}
                width={1200}
                onClose={() => onClose()}
                footer={footerList}
            >
                {
                    extensionDrawerState.open &&
                    <Approval
                        {...config}
                        footer={null}
                        getTaskListPage={getLatestRejectTaskByInstance}
                        processInstanceId={processInstanceId}
                        subtractHeight={147}
                        isDrawer
                        see={VIEW_TEXT == '查看表单'}
                        showTaskInfo={props?.status === 3}>
                        <Children
                            onUpdateConfig={setConfig}
                            drawerState={extensionDrawerState}
                            setDrawerState={setExtensionDrawerState}
                            setFooterList={setFooterList}
                            extensionState={extensionState}
                            onSubmit={() => {
                                onClose()
                                onUpdated && onUpdated()
                            }}
                            onClose={() => onClose()}
                        ></Children>
                    </Approval>
                }
            </Drawer>
        </div>
    )
}
export default Index
