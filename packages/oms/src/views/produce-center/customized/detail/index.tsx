import { Button, message, Space, Tabs } from 'antd'
import React, { useEffect, useMemo, useState } from 'react'
import styles from './index.module.scss'
import { getBtnJurisdiction, toPrice } from '@/utils'
import { developmentStatusColor, getBusTabs } from './config'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState } from 'ahooks'
import { getDetailMainInfo, getMatchingAndSingleStockInfo, getSummaryInfo, getTabDetailInfo, getTabTechnicalInfo, stockFull } from '@/api/produce-center/sales-approval'
import { TECHNOLOGY_DEVELOP_PERMISSION, productionScheduleStatusColor, MATERIA_BUY_PERMISSION } from '../config'
import { DetailInfo, MainData, StockInfo, TechnologyInfo } from './interface'
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from '@/utils/dict.handler'
import dayjs from 'dayjs'
import AuthWrapper from '@/components/auth-wrapper'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'
import { materialProcurementBrief, techDevBrief } from '@/api/produce-center/customized'
import DrawingFile from '../components/drawing-file'
import LongTerm from '../components/long-term'
import OverLine from '@/components/overLine'
const dict = await DictHandler(
    'commodity_machine_type,order_production_task_development_status,order_type',
    {
        structure: ObjectMapStructure
    }
)

interface IHead {
    label: string
    value?: string | JSX.Element | undefined
    clickFun?: () => void
}

export default function index() {
    const { state }: {
        state: {
            id: number, tabType: number
        }
    } = useLocation()
    console.log(state);

    const [mainData, setMainData] = useState<Partial<MainData>>()
    const [longTermOpen, setLongTermOpen] = useSetState({
        open: false,
        id: 0
    })
    const [drawingOpen, setDrawingOpen] = useSetState({
        open: false,
        machineType: 0,
        id: 0
    })
    const [tabKey, setTabKey] = useState<string>()
    const [modal_obj, setModal_obj] = useSetState<ModalState>({
        title: '操作确认',
        open: false,
        loading: false,
        tips: true,
        contTxt: undefined,
        children: <></>
    })
    useEffect(() => {
        console.log(state);

        if (state?.id) {
            getMainData(state.id)
        }
    }, [state])
    const permissType: Record<number, Record<string, string>> = {
        1: TECHNOLOGY_DEVELOP_PERMISSION,
        2: MATERIA_BUY_PERMISSION,
    }
    const getMainData = useMemoizedFn(async (id: number) => {
        let apiFn = state?.tabType == 1 ? techDevBrief : materialProcurementBrief
        let res = await apiFn(id)
        // res.data.productionBatchList = ['dsfsdfsdfsdf234324234', '2342f23f23f2ff2f323f23f', '23f23f23f23f23f23f23f', 'f23f23f232f23']
        setMainData(res.data)
    })
    const headInfo: IHead[] = [
        {
            label: '订单编号',
            value: mainData?.orderCode,
        },
        {
            label: '生产批次',
            value: mainData?.productionBatchList?.join(',')
        },
        {
            label: '订单类型',
            value: mainData?.orderType ? dict?.order_type?.[mainData?.orderType] : ''
        },
        {
            label: '接单日期',
            value: mainData?.orderAcceptedDate ? dayjs(mainData?.orderAcceptedDate).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    ]
    const handleMap: Record<string, { key: string, permissionId: string, fn: () => void }> = {
        图纸文件: {
            key: 'drawing',
            permissionId: TECHNOLOGY_DEVELOP_PERMISSION.DRAWING_FILES,
            fn: () => {
                setDrawingOpen({
                    open: true,
                    id: state?.id ?? 0,
                    machineType: mainData?.machineType ?? 0
                })
            }
        },
        长线物料: {
            key: 'long',
            permissionId: TECHNOLOGY_DEVELOP_PERMISSION.LONGTERM_DEV,
            fn: () => {
                setLongTermOpen({
                    open: true,
                    id: state?.id ?? 0,
                })
            }
        }
    }
    // 更新页面
    const updataPage = useMemoizedFn(() => {
        getMainData(state.id)
    })
    const tabChange = useMemoizedFn((key: string) => {
        console.log(key);
        setTabKey(key)
    })

    return (
        <div>
            <div className={styles.head}>
                <div className={styles.titleDom}>
                    <span className={styles.title}>生产任务单</span>
                    {
                        mainData?.developmentStatus ?
                            <>
                                <div className={styles.status} style={{ backgroundColor: developmentStatusColor[mainData?.developmentStatus] }}>
                                    {dict?.order_production_task_development_status?.[mainData?.developmentStatus]}
                                </div>
                            </> : ''
                    }
                </div>
                <Space>
                    {
                        mainData?.statusActionList?.map(v => {
                            return <AuthWrapper key={v} permissionId={handleMap[v]?.permissionId}>
                                <Button type='primary' ghost={v !== '提交'} onClick={e => handleMap[v]?.fn()}>{v}</Button>
                            </AuthWrapper>
                        })
                    }
                </Space>
            </div>
            <div className={styles.desc}>
                {
                    headInfo?.map((val, key) => {
                        return <div className={`${styles['desc-item']} ${key == headInfo?.length - 1 ? '' : styles.line}`} >
                            <span className={styles.label}>{val.label}</span>
                            <div className={styles.value} >
                                {val.value}
                            </div>
                        </div>
                    })
                }
            </div>
            <Tabs items={getBusTabs(state, mainData)} onChange={e => tabChange(e)} ></Tabs>
            <ResultModal
                onCancel={() => {
                    setModal_obj({ open: false })
                }}
                closable
                width={360}
                footer={modal_obj.footer}
                {...modal_obj}
            >
                {modal_obj.children}
            </ResultModal>
            <DrawingFile updataPage={updataPage} openData={drawingOpen} setOpenData={setDrawingOpen}></DrawingFile>
            <LongTerm updataPage={updataPage} openData={longTermOpen} setOpenData={setLongTermOpen}></LongTerm>
        </div>
    )
}
