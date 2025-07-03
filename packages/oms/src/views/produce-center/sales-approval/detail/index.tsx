import { Button, message, Space, Tabs } from '@shared/deps/antd'
import React, { useEffect, useMemo, useState } from '@shared/deps/react'
import styles from './index.module.scss'
import { getBtnJurisdiction, toPrice } from '@/utils'
import { getBusTabs } from './config'
import Submit from '../components/submit'
import { useLocation } from 'react-router-dom'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { getDetailMainInfo, getMatchingAndSingleStockInfo, getSummaryInfo, getTabDetailInfo, getTabTechnicalInfo, stockFull } from '@/api/produce-center/sales-approval'
import { NO_STANDARD_SALES_APPROVAL_PERMISSION, productionScheduleStatusColor, STANDARD_SALES_APPROVAL_PERMISSION } from '../config'
import { DetailInfo, MainData, StockInfo, TechnologyInfo } from './interface'
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from '@/utils/dict.handler'
import dayjs from '@shared/deps/dayjs'
import AuthWrapper from '@/components/auth-wrapper'
import ResultModal, { ModalState } from '@/views/auth-management/common-components/result-modal'
import SingleSubmit from '../components/single-submit'
const dict = await DictHandler(
    'commodity_machine_type,order_production_task_production_schedule_status,order_type',
    {
        structure: ObjectMapStructure
    }
)

interface IHead {
    label: string
    value?: string | number
    clickFun?: () => void
}

export default function index() {
    const { state }: {
        state: {
            productionScheduleType: number, id: number, orderType: number
        }
    } = useLocation()
    const [mainData, setMainData] = useState<Partial<MainData>>()

    const [submitOpen, setSubmitOpen] = useSetState({
        id: 0,
        isEdit: false,
        open: false,
        orderType: 0
    })
    const [singleOpen, setSingleOpen] = useSetState({
        open: false,
        deliveryTime: 0,
        isEdit: false,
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
            setSubmitOpen({ id: state?.id, orderType: state?.orderType })
        }
    }, [state])
    const permissType: Record<number, Record<string, string>> = {
        1: STANDARD_SALES_APPROVAL_PERMISSION,
        2: NO_STANDARD_SALES_APPROVAL_PERMISSION,
    }
    const getMainData = useMemoizedFn(async (id: number) => {
        let res = await getDetailMainInfo(id)
        setMainData(res.data)
    })
    const headInfo: IHead[] = [
        {
            label: '发货日期',
            value: mainData?.deliveryDate ? dayjs(mainData?.deliveryDate).format('YYYY-MM-DD HH:mm:ss') : '',
        },
        {
            label: '订单数量',
            value: mainData?.commodityTotalQty?.toLocaleString()
        },
        {
            label: '订单类型',
            value: mainData?.orderType ? dict?.order_type?.[mainData?.orderType] : ''
        },
        {
            label: '订单创建日期',
            value: mainData?.orderCreatedTime ? dayjs(mainData?.orderCreatedTime).format('YYYY-MM-DD HH:mm:ss') : ''
        },
        {
            label: '接单日期',
            value: mainData?.orderAcceptedDate ? dayjs(mainData?.orderAcceptedDate).format('YYYY-MM-DD HH:mm:ss') : ''
        }
    ]
    const handleMap: Record<string, { key: string, permissionId: string, fn: () => void }> = {
        库存充足: {
            key: 'stock',
            permissionId: permissType[state?.orderType]?.FULL_STOCK,
            fn: () => {
                setModal_obj({
                    open: true,
                    tips: false,
                    width: 500,
                    onOk: async () => {
                        await stockFull([state?.id])
                        message.success('生产任务单状态更新成功')
                        setModal_obj({ open: false })
                        updataPage()
                    },
                    contTxt: {
                        title: '库存充足',
                        txt: '此商品无需排产，库存数量满足',
                        warn: '确认后此订单商品无法进行排产，是否继续？'
                    }
                })
            }
        },
        提交: {
            key: 'submit',
            permissionId: permissType[state?.orderType]?.SUBMIT,
            fn: () => {
                setSubmitOpen({ open: true, id: state?.id })
            }
        },
        单机提交: {
            key: 'onesubmit',
            permissionId: permissType[state?.orderType]?.ONE_MACHINE_SUBMIT,
            fn: () => {
                setSingleOpen({ open: true, id: state?.id, isEdit: false, deliveryTime: mainData?.deliveryDate! })
            }
        },
        修订: {
            key: 'edit',
            permissionId: permissType[state?.orderType]?.EDIT,
            fn: () => {
                if (state?.productionScheduleType === 1) {
                    setSubmitOpen({ open: true, isEdit: true, id: state.id })
                } else {
                    setSingleOpen({ open: true, isEdit: true, id: state.id })
                }
            }
        }
    }
    // 更新页面
    const updataPage = useMemoizedFn(() => {
        // if (tabKey) tabChange(tabKey)
        getMainData(state.id)
    })
    const tabChange = useMemoizedFn((key: string) => {
        console.log(key);
        setTabKey(key)
        // switch (key) {
        //     case '1':
        //         getDetailInfo(state?.id)
        //         break;
        //     case '2':
        //         getStockInfo(state?.id)
        //         break;
        //     case '3':
        //         getTechnologyInfo(state?.id)
        //         break;
        //     default:
        //         break;
        // }
    })

    return (
        <div>
            <div className={styles.head}>
                <div className={styles.titleDom}>
                    <span className={styles.title}>生产任务单</span>
                    {
                        mainData?.productionScheduleStatus ?
                            <>
                                <div className={styles.status} style={{ backgroundColor: productionScheduleStatusColor[mainData?.productionScheduleStatus] }}>
                                    {dict?.order_production_task_production_schedule_status?.[mainData?.productionScheduleStatus]}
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
                            <span className={styles.value}>{val.value}</span>
                        </div>
                    })
                }
            </div>
            <Tabs items={getBusTabs(state)} onChange={e => tabChange(e)} ></Tabs>
            <Submit updataPage={updataPage} submitOpen={submitOpen} setSubmitOpen={setSubmitOpen}></Submit>
            <SingleSubmit orderType={state?.orderType} openData={singleOpen} setOpen={setSingleOpen} updataList={updataPage}></SingleSubmit>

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
        </div>
    )
}
