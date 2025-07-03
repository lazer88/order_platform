import { drawerStateType } from "../interface"
import { useEffect, useState } from '@shared/deps/react'
import Drawer from "@/components/drawer"
import { useSetState } from '@shared/deps/ahooks'
import Approval from "@/components/approval"
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import Children from "./children"
import { getExtensionView, getExtensionViewForApproval } from "@/api/finance/price-apply"
import modules from '../const.module.scss';

const applyDrawer = (props: {
    drawerState: drawerStateType,
    setDrawerState: Function,
    onClose: Function,
    onSubmit?: Function,
}) => {

    const { drawerState, setDrawerState, onClose, onSubmit } = props

    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    const [footerList, setFooterList] = useState<any>()
    const [extensionState, setExtensionState] = useState<any>()

    useEffect(() => {
        if (drawerState.open) {
            if (drawerState.type === 'approve') {
                getExtensionViewForApproval(drawerState.id).then(async ({ data }) => {
                    setExtensionState(data)
                })
            } else {
                getExtensionView(drawerState.id).then(({ data }) => {
                    setExtensionState(data)
                })
            }
        } else {
            setExtensionState({})
        }
    }, [drawerState.open])

    return (
        <div >
            <Drawer
                title={<span style={{ fontWeight: 'bold' }}>延期申请单</span>}
                // open={true}
                open={drawerState.open}
                width={1200}
                onClose={() => onClose()}
                footer={footerList}
            // footer={null}
            >
                {
                    drawerState.open &&
                    <Approval
                        className={modules.approves}
                        {...config}
                        footer={null}
                        subtractHeight={140}
                        processInstanceId={drawerState.processInstanceId}
                        see={drawerState.type === 'look'}
                        isDrawer={true}>
                        <Children
                            onUpdateConfig={setConfig}
                            drawerState={drawerState}
                            setDrawerState={setDrawerState}
                            setFooterList={setFooterList}
                            extensionState={extensionState}
                            onSubmit={() => onSubmit ? onSubmit() : onClose()}
                            onClose={() => onClose()}
                        ></Children>
                    </Approval>
                }
            </Drawer>
        </div>
    )
}
export default applyDrawer