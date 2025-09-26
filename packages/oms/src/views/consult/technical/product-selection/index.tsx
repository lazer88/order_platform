import DrawerView from "@/components/drawer";
import { useSetState } from '@shared/deps/ahooks';
import { Button, Descriptions, message } from '@shared/deps/antd';
import { useEffect, useMemo, useRef, useState } from '@shared/deps/react';
import Checkdom from "./checkdom";
import { assignReceiverOrder, receiveOrder, rejectApprove, viewTechnologicalConsult } from "@/api/consult/technical";
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import { useBoolean } from "@/hooks";
import ApprpvalDetail from '@/views/consult/technical/product-selection/compoments/approval'
import { SetState } from '@shared/deps/ahooks';
import ReceivePeople from "./compoments/receive-people";
import { listOrgUserTree } from "@/api/approval";
import store from "@/store";
// import { buildResultTree, findPaths } from "./config";
import { DictHandler, getBtnJurisdiction } from "@/utils";
import { ObjectMapStructure } from "@/utils/dict.handler";
import { Columns, CONSULT_TECHNICAL_PERMISSION } from "../config";
// import { listHandle, ListProps } from '@/views/consult/consult-order/futures/detail/config'
import RejectModal from "./compoments/reject-modal";
import { buildResultTree, findPaths } from "@shared/src/views/consult-technology/product-selection/config";

type IProps = {
    projectOpen: { open: boolean; detailId: Columns | null, type: 'check' | 'approve' | 'receive' }
    setProjectOpen: SetState<{
        open: boolean;
        detailId: Columns | null;
        type: "check" | "approve" | "receive";
    }>,
    onReset: () => void
    fromApproveValue?: { id: number | string, processInstanceId: string }
    dict?: any
    source?: string
}
// const keys = `consult_order_technology_assign_orgs`
// const dict = await DictHandler(keys, {
//     structure: ObjectMapStructure
// })
export default function Index({ projectOpen, setProjectOpen, onReset, fromApproveValue, dict,source }: IProps) {
    // 指派他人接单
    const [receiveModalConfig, setReceiveModalConfig] = useSetState<{
        open: boolean,
        orgList: any
    }>({ open: false, orgList: [] })
    // 驳回窗口
    const [rejectData, setRejectData] = useSetState<{
        open: boolean,
    }>({ open: false })
    const { user } = store.getState().counter
    const [loading, setLoading] = useBoolean(false)
    const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
    const receiveOrderItem = async (assign?: number) => {
        setLoading.on()
        try {
            let res: any
            if (assign) {
                res = await assignReceiverOrder({ assignTechnologyId: projectOpen?.detailId?.id, assignUserId: assign })
            } else {
                res = await receiveOrder({ technologyIdList: [projectOpen?.detailId?.id] })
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
            getBtnJurisdiction(CONSULT_TECHNICAL_PERMISSION.RECEIVE) &&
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
                    )
                    }
                    {
                        getBtnJurisdiction(CONSULT_TECHNICAL_PERMISSION.REJECT) && projectOpen?.detailId?.status === 124 &&
                        <>
                            <Button danger onClick={() => { setRejectData({ open: true }) }}>
                                驳回
                            </Button>
                        </>
                    }
                    {
                        getBtnJurisdiction(CONSULT_TECHNICAL_PERMISSION.RECIVEOTHER) && projectOpen?.detailId?.status === 124 &&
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
                    }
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
        // else if (projectOpen?.type === 'check') {
        //     return (
        //         <div className="footer-center" style={{ padding: '4px' }}>
        //             {receiveBtn}
        //             <Button
        //                 type="primary"
        //                 onClick={() => setProjectOpen({ open: false })}
        //                 loading={loading}
        //             >
        //                 关闭
        //             </Button>
        //         </div>
        //     )
        // } 
        else {
            return undefined
        }

    }, [projectOpen.open])

    const title = {
        check: '查看',
        approve: '审批',
        receive: '接单'
    }

    return (
        <>{
            projectOpen.open && <DrawerView
                width={1232}
                open={projectOpen.open}
                footer={foot}
                maskClosable={false}
                title={title?.[projectOpen?.type]}
                onClose={() => setProjectOpen({ open: false })}
            >
                {
                    fromApproveValue ?
                        <>
                            <ApprpvalDetail
                                modalData={{
                                    id: fromApproveValue?.id,
                                    processInstanceId: fromApproveValue?.processInstanceId,
                                    type: projectOpen?.type
                                }}
                                setModalData={setProjectOpen}
                                onReset={onReset}
                            />
                        </>
                        :
                        (
                            <>
                                {
                                    projectOpen?.detailId?.status === 124 ?
                                        <Checkdom id={projectOpen?.detailId?.id}></Checkdom> :
                                        projectOpen?.detailId?.id && <ApprpvalDetail
                                            modalData={{
                                                id: projectOpen?.detailId?.id,
                                                processInstanceId: projectOpen?.detailId?.processInstanceId,
                                                type: projectOpen?.type
                                            }}
                                            setModalData={setProjectOpen}
                                            onReset={onReset}
                                            source={source} // 价格咨询查看
                                        />

                                }
                            </>
                        )

                }
            </DrawerView>
        }
            <ResultModal {...resultModalConfig} onOk={() => setResultModalConfig({ open: false })}></ResultModal>
            {
                receiveModalConfig?.open === true &&
                <ReceivePeople
                    open={receiveModalConfig?.open}
                    // id={receiveModalConfig?.id}
                    orgList={receiveModalConfig?.orgList}
                    onOkPeople={(res) => {
                        console.log(res);
                        setReceiveModalConfig({ open: false })
                        receiveOrderItem(res?.assign)
                    }}
                    onCancel={() => setReceiveModalConfig({ open: false })}
                ></ReceivePeople>
            }
            {
                rejectData?.open === true &&
                <RejectModal
                    open={rejectData?.open}
                    onOkMethod={(res) => {
                        rejectApprove({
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
            }

        </>
    )
}