import { Button, Space, Tabs } from '@shared/deps/antd'
import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import styles from './index.module.scss'
import { DictHandler, getBtnJurisdiction } from '@/utils'
import { getBusTabs } from './config'
import Submit from '../../sales-approval/components/submit'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getProductionTaskBriefDetailById, getProductionTaskDetailById } from '@/api/produce-center/produce-plan'
import AuthWrapper from '@/components/auth-wrapper'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { MAINTENANCE_PERMISSION, PRODUCE_TASK_PERMISSION } from '../config'
import type { MainData } from './interface'
import { issuanceStatusColor } from '../produceTask/config'
import RejectDrawer from '../components/reject-drawer'
import AssignBaseDrawer from '../components/assign-base-drawer'
import IssueProduceLine from '../components/issue-produce-line'
import dayjs from '@shared/deps/dayjs'
import NoticeUpload from '../components/notice-upload'
interface IHead {
    label: string
    value?: string | number
    clickFun?: () => void
    render?: (val: any) => void
}
const dict = await DictHandler(
    'order_production_task_development_status,order_production_task_detail_issuance_status,order_production_task_detail_order_level',
    {
        structure: ObjectMapStructure
    }
)
export default function index() {
    const [mainData, setMainData] = useState<Partial<MainData>>()
    const { state }: { state: { id: number, orderType: number } } = useLocation()
    const [issueOpen, setIssueOpen] = useSetState({
        open: false,
        id: 0,
    })
    const [rejectOpen, setRejectOpen] = useSetState({
        open: false,
        id: 0,
    })
    const [assignOpen, setAssignOpenOpen] = useSetState({
        open: false,
        id: 0,
    })
    const [noticeOpen, setNoticeOpen] = useSetState({
        id: 0,
        open: false
    })
    useEffect(() => {
        if (state?.id) {
            getMainData()
        }
    }, [state])
    const getMainData = useMemoizedFn(async () => {
        let res = await getProductionTaskBriefDetailById(state?.id)
        setMainData(res.data)
    })
    const headInfo: IHead[] = [
        {
            label: '生产批次',
            value: mainData?.productionBatch ?? '--'
        },
        {
            label: '交货日期',
            value: mainData?.deliveryTime ? dayjs(mainData?.deliveryTime).format('YYYY-MM-DD') : '--'
        },
        {
            label: '生产数量',
            value: mainData?.productionNum ?? '--'
        },
        {
            label: '订单等级',
            value: mainData?.orderLevel ? dict?.order_production_task_detail_order_level?.[mainData?.orderLevel] : '--'
        },
        {
            label: '开发状态',
            value: mainData?.developmentStatus ? dict?.order_production_task_development_status?.[mainData?.developmentStatus] : "--"
        }
    ]
    const handleMap: Record<string, { key: string, permissionId: string, fn: () => void }> = {
        下达产线: {
            key: 'check',
            permissionId: PRODUCE_TASK_PERMISSION?.ISSUE_PRODUCT_LINE,
            fn: () => {
                setIssueOpen({
                    open: true,
                    id: state?.id,
                })
            }
        },
        驳回: {
            key: 'reject',
            permissionId: PRODUCE_TASK_PERMISSION?.REJECT,
            fn: () => {
                setRejectOpen({
                    open: true,
                    id: state?.id
                })
            }
        },
        指派基地: {
            key: 'assign',
            permissionId: PRODUCE_TASK_PERMISSION?.ASSIGN_BASE,
            fn: () => {
                setAssignOpenOpen({
                    open: true,
                    id: state?.id
                })
            }
        },
        维护: {
            key: 'maintenance',
            permissionId: MAINTENANCE_PERMISSION.MAINTENANCE_BTN,
            fn: () => {
                setNoticeOpen({ open: true, id: state.id })
            }
        }
    }
    return (
        <div>
            <div className={styles.head}>
                <div className={styles.titleDom}>
                    <span className={styles.title}>生产任务单</span>
                    {
                        mainData?.issuanceStatus ?
                            <>
                                <div className={styles.status} style={{ backgroundColor: issuanceStatusColor[mainData?.issuanceStatus] }}>
                                    {dict?.order_production_task_detail_issuance_status?.[mainData?.issuanceStatus]}
                                </div>
                            </> : ''
                    }
                </div>
                <Space>
                    {
                        mainData?.statusActionList?.map(v => {
                            return <AuthWrapper key={v} permissionId={handleMap[v]?.permissionId}>
                                <Button type={'primary'} danger={v === '驳回'} key={v} ghost={v !== '提交'} onClick={e => handleMap[v]?.fn()}>{v}</Button>
                            </AuthWrapper>
                        })
                    }
                </Space>
            </div>
            <div className={styles.desc}>
                {
                    headInfo?.map((val, key) => {
                        return <div key={key} className={`${styles['desc-item']} ${key == headInfo?.length - 1 ? '' : styles.line}`} >
                            <span className={styles.label}>{val.label}</span>
                            <span className={styles.value}>{val.value}</span>
                        </div>
                    })
                }
            </div>
            <Tabs items={getBusTabs(state)}></Tabs>
            <RejectDrawer updataPage={getMainData} rejectOpen={rejectOpen} setRejectOpen={setRejectOpen}></RejectDrawer>
            <AssignBaseDrawer updataPage={getMainData} assignOpen={assignOpen} setAssignOpenOpen={setAssignOpenOpen}></AssignBaseDrawer>
            <IssueProduceLine updataPage={getMainData} issueOpen={issueOpen} setIssueOpen={setIssueOpen}></IssueProduceLine>
            <NoticeUpload updataPage={getMainData} setOpenData={setNoticeOpen} openData={noticeOpen}></NoticeUpload>

        </div>
    )
}