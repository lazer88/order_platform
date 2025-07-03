import { drawerStateType } from "../interface"
import { useEffect, useState } from '@shared/deps/react'
import Drawer from "@/components/drawer"
import { useSetState } from '@shared/deps/ahooks'
import Approval from "@/components/approval"
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import Children from "./children"
import { getAdvanceDeliveryView, getAdvanceDeliveryViewApproval } from "@/api/finance/price-apply"
import modules from '../const.module.scss';

const applyDrawer = (props: {
    drawerState: drawerStateType,
    setDrawerState: Function,
    onSubmit?: Function,
    onClose: Function,
}) => {

    const { drawerState, setDrawerState, onClose, onSubmit } = props
    const [loading, setLoading] = useState(false)
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    const [advanceDeliveryState, setAdvanceDeliveryState] = useState<any>()
    const [footerList, setFooterList] = useState<any>()

    useEffect(() => {
        if (drawerState.open) {
            setLoading(true)
            if (drawerState.type === 'approve') {
                getAdvanceDeliveryViewApproval(drawerState.id).then(async ({ data }) => {
                    setAdvanceDeliveryState(data)
                }).finally(() => setLoading(false))
            } else {
                getAdvanceDeliveryView(drawerState.id).then(({ data }) => {
                    setAdvanceDeliveryState(data)
                }).finally(() => setLoading(false))
            }
        } else {
            setAdvanceDeliveryState({})
        }
    }, [drawerState.open])


    return (
        <div>
            <Drawer
                title={<span style={{ fontWeight: 'bold' }}>提前发货申请单</span>}
                // open={true}
                open={drawerState.open}
                width={1000}
                onClose={() => onClose()}
                footer={footerList}
            >
                {
                    drawerState.open &&
                    <Approval
                        {...config}
                        footer={null}
                        className={modules.approves}
                        subtractHeight={140}
                        see={drawerState.type === 'look' ? true : false}>
                        <Children
                            onUpdateConfig={setConfig}
                            drawerState={drawerState}
                            setDrawerState={setDrawerState}
                            setFooterList={setFooterList}
                            advanceDeliveryState={advanceDeliveryState}
                            onClose={() => onClose()}
                            onSubmit={() => {
                                onSubmit ? onSubmit() : onClose()
                            }}
                        // loading={loading}
                        ></Children>
                    </Approval>
                }
            </Drawer>
        </div>
    )
}
export default applyDrawer