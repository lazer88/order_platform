import { SetState, useSetState } from "@shared/deps/ahooks";
import { Columns, CONSULT_COMMERCIAL_TOOLS_PERMISSION } from "../config";
import DrawerView from "@/components/drawer";
import { useMemo } from "@shared/deps/react";
import { getBtnJurisdiction } from "@/utils/common";
import { Button, message } from "@shared/deps/antd";
import { listOrgUserTree } from "@/api/approval";
import store from "@/store";
import { buildResultTree, findPaths } from "@shared/src/views/consult-technology/product-selection/config";
import { useBoolean } from "@/hooks";
import ResultModal, { ModuleProps } from "@/views/auth-management/common-components/result-modal";
import ReceivePeople from "../../technical/product-selection/compoments/receive-people";
import RejectModal from "../../technical/product-selection/compoments/reject-modal";
import Checkdom from "./checkdom";
import ApprovalDetail from '../approval'
import { consultCommercialToolAssignReceiver, consultCommercialToolReceive, consultCommercialToolReject } from "@/api/consult/commercial-tool";

type IProps = {
    projectOpen: { open: boolean; detailId: Columns | null; type: 'check' | 'approve' | 'receive' }
    setProjectOpen: SetState<{
        open: boolean
        detailId: Columns | null
        type: 'check' | 'approve' | 'receive'
    }>
    onReset?: () => void
    fromApproveValue?: { id: number | string; processInstanceId: string }
    dict?: any
    source?: string
}

export default function Index({ projectOpen, setProjectOpen, onReset = () => {}, fromApproveValue, dict, source }: IProps) {

    // 指派他人接单
    const [receiveModalConfig, setReceiveModalConfig] = useSetState<{
        open: boolean
        orgList: any
    }>({ open: false, orgList: [] })
    // 驳回窗口
    const [rejectData, setRejectData] = useSetState<{
        open: boolean
    }>({ open: false })
    const { user } = store.getState().counter
    const [loading, setLoading] = useBoolean(false)
    const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
    const receiveOrderItem = async (assign?: number) => {
        setLoading.on()
        try {
            let res: any
            if (assign) {
                res = await consultCommercialToolAssignReceiver({ assignId: projectOpen?.detailId?.id, assignUserId: assign })
            } else {
                res = await consultCommercialToolReceive({ idList: [projectOpen?.detailId?.id] })
            }
            setLoading.off()
            // console.log(res.data.failConsultList)
            if (res.data.failConsultList && res.data.failConsultList?.length) {
                setResultModalConfig({
                    title: '接单失败',
                    open: true,
                    closeButtonProps: { show: false },
                    contTxt: {
                        title: assign ? '指派他人接单失败' : '接单失败',
                        txt: `以下咨询单${assign ? '指派他人' : ''}接单失败`,
                        warn: '操作失败，请检查！',
                        columns: [
                            {
                                title: '咨询单号',
                                dataIndex: 'consultCode'
                            },
                            {
                                title: '错误原因',
                                dataIndex: 'failReason'
                            }
                        ],
                        list: res.data.failConsultList
                    }
                })
            } else {
                message.success(`${assign ? '指派他人' : ''}接单成功!`)
                onReset()
                setProjectOpen({ open: false })
            }
        } catch (error) {
            console.log(error)

            setLoading.off()
        }
    }
    // 查看的情况下有两种按钮情况 接单、关闭 （审批在审批组件）
    const receiveBtn = useMemo(() => {
        return (
            getBtnJurisdiction(CONSULT_COMMERCIAL_TOOLS_PERMISSION.RECEIVE) &&
            projectOpen?.detailId?.statusActionList &&
            projectOpen?.detailId?.statusActionList?.findIndex((v: string) => v == '接单') > -1
        )
    }, [])
    const foot = useMemo(() => {
        if (projectOpen?.type === 'receive' || projectOpen?.type === 'check') {
            return (
                <div className="footer-center" style={{ padding: '4px' }}>
                    {receiveBtn && (
                        <>
                            <Button type="primary" ghost onClick={() => setProjectOpen({ open: false })}>
                                取消
                            </Button>
                        </>
                    )}
                    {getBtnJurisdiction(CONSULT_COMMERCIAL_TOOLS_PERMISSION.REJECT) &&
                        projectOpen?.detailId?.status === 124 && (
                            <>
                                <Button
                                    danger
                                    onClick={() => {
                                        setRejectData({ open: true })
                                    }}
                                >
                                    驳回
                                </Button>
                            </>
                        )}
                    {getBtnJurisdiction(CONSULT_COMMERCIAL_TOOLS_PERMISSION.RECIVEOTHER) &&
                        projectOpen?.detailId?.status === 124 && (
                            <>
                                <Button
                                    type="primary"
                                    onClick={() => {
                                        listOrgUserTree({
                                            orgQueryType: 1,
                                            userQueryType: 1,
                                            appointOrgId: user?.rootOrgId,
                                            appointPostCodeList: [17, 19]
                                        }).then(({ data }) => {
                                            // const list: ListProps[] = []
                                            // Object.keys(dict?.consult_order_technology_assign_orgs ?? [])?.map(v => {
                                            //     list.push(...listHandle(data, Number(v)))
                                            // })
                                            // setReceiveModalConfig({
                                            //     open: true,
                                            //     orgList: list ?? []
                                            // })
                                            const targetIds: (number | string)[] = []
                                            Object.keys(dict?.consult_order_technology_assign_orgs ?? [])?.map(v => {
                                                targetIds.push(Number(v))
                                            })
                                            // 构建节点
                                            const findPathss = findPaths(data, targetIds)
                                            setReceiveModalConfig({
                                                open: true,
                                                orgList: buildResultTree(data, findPathss, targetIds) ?? []
                                            })
                                        })
                                    }}
                                >
                                    指派他人接单
                                </Button>
                            </>
                        )}
                    <Button
                        type="primary"
                        onClick={() => {
                            receiveBtn ? receiveOrderItem() : setProjectOpen({ open: false })
                        }}
                        loading={loading}
                    >
                        {receiveBtn ? '接单' : '关闭'}
                    </Button>
                </div>
            )
        }
        else {
            return undefined
        }
    }, [projectOpen.open])

    const title = {
        check: '查看',
        approve: '审批',
        receive: '接单'
    }

    const approvalDom = useMemo(() => {
        const approvalData = fromApproveValue 
        ? {
            id: fromApproveValue.id,
            processInstanceId: fromApproveValue.processInstanceId,
            type: projectOpen?.type
            }
        : projectOpen?.detailId?.id
        ? {
            id: projectOpen.detailId.id,
            processInstanceId: projectOpen.detailId.processInstanceId,
            type: projectOpen.type
            }
        : null;

        // 如果没有数据，直接返回 null
        if (!approvalData) return null;

        // 根据条件渲染不同的组件
        if (fromApproveValue) {
        return (
            <ApprovalDetail
                source={source} 
                modalData={approvalData}
                setModalData={setProjectOpen}
                onReset={onReset}
            />
        );
        }

        // 使用 detailId 的解构
        const { detailId } = projectOpen;
        const shouldRenderCheckdom = detailId?.status === 124;

        return shouldRenderCheckdom ? (
            <Checkdom id={detailId.id} source={source} />
        ) : (
        <ApprovalDetail
            source={source}
            modalData={approvalData}
            setModalData={setProjectOpen}
            onReset={onReset}
        />
        );

    }, [fromApproveValue, projectOpen, setProjectOpen, onReset])

    

    return (
        <>
            {
                projectOpen.open && (
                    <DrawerView
                        width={1350}
                        open={projectOpen.open}
                        footer={foot}
                        maskClosable={false}
                        title={title?.[projectOpen?.type]}
                        onClose={() => setProjectOpen({ open: false })}
                    >
                        {approvalDom}
                        <ResultModal {...resultModalConfig} onOk={() => setResultModalConfig({ open: false })}></ResultModal>
                        {receiveModalConfig?.open === true && (
                            <ReceivePeople
                                open={receiveModalConfig?.open}
                                // id={receiveModalConfig?.id}
                                orgList={receiveModalConfig?.orgList}
                                onOkPeople={res => {
                                    console.log(res)
                                    setReceiveModalConfig({ open: false })
                                    receiveOrderItem(res?.assign)
                                }}
                                onCancel={() => setReceiveModalConfig({ open: false })}
                            ></ReceivePeople>
                        )}
                        {rejectData?.open === true && (
                            <RejectModal
                                open={rejectData?.open}
                                onOkMethod={res => {
                                    consultCommercialToolReject({
                                        actionName: '驳回',
                                        actionType: 2,
                                        consultId: projectOpen?.detailId?.id,
                                        content: res?.content
                                    }).then(({ data }) => {
                                        message.success('驳回成功')
                                        setRejectData({ open: false })
                                        onReset()
                                        setProjectOpen({ open: false })
                                    })
                                }}
                                onCancel={() => setRejectData({ open: false })}
                            />
                        )}
                    </DrawerView>
                )
            }
        </>
    )
}