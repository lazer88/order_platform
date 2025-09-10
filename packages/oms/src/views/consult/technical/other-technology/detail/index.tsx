import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import { useBoolean } from '@/hooks'
import { useSetState } from '@shared/deps/ahooks'
import Drawer, { DrawerProps } from '@/components/drawer'
import modules from './index.module.scss'
import { Button, message, Table } from '@shared/deps/antd'
import ResultModal, { ModuleProps } from '@/views/auth-management/common-components/result-modal'
import { DictHandler, getBtnJurisdiction } from '@/utils'
import { MyDrawerProps } from '../..'
import { TShowType } from '@/views/consult/consult-order/futures'
import Children from './children'
import { CONSULT_TECHNICAL_PERMISSION } from '../../config'
import { assignReceiverOrder, receiveOrder, rejectApprove } from '@/api/consult/technical'
import ReceivePeople from '../../product-selection/compoments/receive-people'
import { getTaskListPage, listOrgUserTree } from '@/api/approval'
import store from '@/store'
// import { listHandle, ListProps } from '../../product-selection/config'
import { ObjectMapStructure } from '@/utils/dict.handler'
// import { listHandle, ListProps } from '@/views/consult/consult-order/futures/detail/config'
import { buildResultTree, dict, findPaths } from '@shared/src/views/consult-technology/product-selection/config'
import { SetState } from '@shared/deps/ahooks'
import RejectModal from '@/views/consult/technical/product-selection/compoments/reject-modal'
import TitleBar from '@/components/title-bar'
import { columns } from '@/views/consult/components/approval/config'
// import { PContextProps } from './config'
import Approval from '@/views/consult/components/approval'
import { PContextProps } from '@shared/src/views/consult-technology/product-selection/interface'
interface Iprops {
    otherDrawer: MyDrawerProps
    setOtherDrawer: SetState<MyDrawerProps>
    state: TShowType
    getPageList?: Function
}

// const keys = `consult_order_technology_assign_orgs`
// const dict = await DictHandler(keys, {
// 	structure: ObjectMapStructure
// })

export default function index(props: Iprops) {
    const { otherDrawer, setOtherDrawer, state, getPageList } = props
    const [resultModalConfig, setResultModalConfig] = useSetState<ModuleProps>({})
    const [loading, setLoading] = useBoolean(false)
    const [approvalList, setApprovalList] = useState<any>([])
    const { user } = store.getState().counter
    // 指派他人接单
    const [receiveModalConfig, setReceiveModalConfig] = useSetState<{
        open: boolean,
        orgList: any
    }>({ open: false, orgList: [] })

    // 驳回窗口
    const [rejectData, setRejectData] = useSetState<{
        open: boolean,
    }>({ open: false })
    const receiveOrderItem = async (assign?: number) => {
        setLoading.on()
        try {
            let res: any
            if (assign) {
                res = await assignReceiverOrder({ assignTechnologyId: state?.id, assignUserId: assign })
            } else {
                res = await receiveOrder({ technologyIdList: [state.id] })
            }
            setLoading.off()
            console.log(res.data.failConsultList)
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
                getPageList && getPageList()
                setOtherDrawer({ open: false })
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
            otherDrawer?.statusActionList &&
            otherDrawer?.statusActionList?.findIndex(v => v == '接单') > -1
            && state?.status === 124
        )
    }, [])
    const foot = useMemo(() => {
        return (
            <div className="footer-center" style={{ padding: '4px' }}>
                {receiveBtn && (
                    <Button type="primary" ghost onClick={() => setOtherDrawer({ open: false })}>
                        取消
                    </Button>
                )}
                {
                    getBtnJurisdiction(CONSULT_TECHNICAL_PERMISSION.REJECT) && state?.status === 124 &&
                    <>
                        <Button danger onClick={() => { setRejectData({ open: true }) }}>
                            驳回
                        </Button>
                    </>
                }
                {
                    getBtnJurisdiction(CONSULT_TECHNICAL_PERMISSION.RECIVEOTHER) && state?.status === 124 && <Button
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
                }
                <Button
                    type="primary"
                    onClick={() => {
                        receiveBtn ? receiveOrderItem() : setOtherDrawer({ open: false })
                    }}
                    loading={loading}
                >
                    {receiveBtn ? '接单' : '关闭'}
                </Button>
            </div>
        )
    }, [otherDrawer?.open])

    // useEffect(() => {
    //     state?.processInstanceId && getTaskListPage({ processInstanceId: state?.processInstanceId })
    //         .then(({ data }) => {
    //             const list = data?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
    //             setApprovalList(list)
    //         })
    // }, [state?.processInstanceId])
    const [config, setConfig] = useSetState<Partial<PContextProps>>({})
    return (
        <div>
            <Drawer
                width={1233}
                open={otherDrawer.open}
                title={otherDrawer.type == 1 ? '查看' : '审批'}
                maskClosable={false}

                footer={foot}
                onClose={() => setOtherDrawer({ open: false })}
            >
                {otherDrawer.open &&
                    <>
                        {
                            state?.status === 124 ? <Children otherDrawer={otherDrawer} setOtherDrawer={setOtherDrawer} state={state} getPageList={getPageList} /> :
                                <Approval {...config}
                                    drawerState={{
                                        id: state?.id,
                                        processInstanceId: state?.processInstanceId,
                                        showType: otherDrawer.type == 1 ? 'see' : 'approve'
                                    }}
                                >
                                    <Children onUpdateConfig={setConfig} otherDrawer={otherDrawer} state={state} setOtherDrawer={setOtherDrawer} getPageList={getPageList} />
                                </Approval>
                        }
                    </>
                }
                {/* {
                    state?.status !== 124 && <>
                        <TitleBar label="审批记录" />
                        <Table
                            rowKey={'id'}
                            pagination={false}
                            columns={columns}
                            dataSource={approvalList}
                        />
                    </>
                } */}
            </Drawer>
            <ResultModal {...resultModalConfig} onOk={() => setResultModalConfig({ open: false })}></ResultModal>
            {
                receiveModalConfig?.open === true && <ReceivePeople
                    open={receiveModalConfig?.open}
                    // id={receiveModalConfig?.id}
                    orgList={receiveModalConfig?.orgList}
                    onOkPeople={(res: any) => {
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
                            consultId: state.id,
                            content: res?.content
                        }).then(({ data }) => {
                            message.success('驳回成功')
                            setRejectData({ open: false })
                            getPageList && getPageList()
                            setOtherDrawer({ open: false })
                        })
                    }}
                    onCancel={() => setRejectData({ open: false })}
                />
            }
        </div>
    )
}
