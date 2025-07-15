import FormRender, { FormInstance, Schema, WidgetProps } from "@/components/form-render"
import modules from '../const.module.scss'
import { useContext, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import TitleBar from "@/components/title-bar"
import { Button, Space, Tooltip, message } from '@shared/deps/antd'
import { SetState } from '@shared/deps/ahooks'
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import { drawerStateType, modalDataType } from "../interface"
import { AContext } from "@/components/approval"
import { TaskInfo } from "@/components/approval/interface"
import { ModalTypeEnum, getOrderStatusColor } from "../const"
import { ObjectMapStructure } from "@/utils/dict.handler"
import { getDictInfo, showStringByLength } from "@/utils"
import OperateModal from "../operate-modal"
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
import { getStatusColor } from "./const"
import { completeTask, getTaskListPage } from "@/api/finance/price-apply"
import { getUserTaskState } from "@/api/approval"
import _ from '@shared/deps/lodash'

interface props {
    onUpdateConfig: SetState<Partial<PContextProps>>
    drawerState: drawerStateType
    setDrawerState: Function
    setFooterList: Function
    advanceDeliveryState: any
    onClose: Function
    onSubmit: Function
}
const dict = await getDictInfo(`finance_price_application_advance_delivery_application_status`, false, ObjectMapStructure)

const drawerFormRender = (props: props) => {
    const { onUpdateConfig, drawerState, setDrawerState, setFooterList, advanceDeliveryState, onSubmit, onClose } = props
    const { toggle, onParamsHandler, onSetApprovalState } = useContext(AContext)
    const formRef = useRef<FormInstance>(null)

    let taskState = {}

    const titleBar = (props: any) => <TitleBar style={{ marginBottom: '0px' }} label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>{props.label}</span>} />
    const SiteInput = useMemoizedFn(({ readOnly, value, ...rest }: WidgetProps) => {
        if (rest.schema.title === '状态') {
            return <div>
                <span style={{ color: getStatusColor(advanceDeliveryState?.status ?? 0), fontWeight: 600 }}>{dict?.finance_price_application_advance_delivery_application_status[advanceDeliveryState?.status ?? 0]}</span>
                {advanceDeliveryState?.status == 22 ? <span style={{ fontSize: '12px', color: '#666666', marginLeft: '8px' }}>({showStringByLength(advanceDeliveryState?.processInstanceName, 8)})</span> : null}
            </div>
        } else if (rest.schema.title === '申请人') {
            return value && value?.length ? <Tooltip placement="top" title={value} color="#fff" styles={{ body: { color: '#333' } }}>
                {value.slice(0, 5)}...
            </Tooltip> : ''
        } else {
            return value ?? ''
        }
    })

    const formList: Schema = {
        type: 'object',
        column: 3,
        labelWidth: 120,
        displayType: 'row',
        properties: {
            title_one: {
                type: 'string',
                cellSpan: 3,
                className: 'mr_bot_10',
                props: {
                    label: '基础信息'
                },
                widget: 'titleBar'
            },
            status: {
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                title: '状态',
            },
            applicantName: {
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                title: '申请人',
            },
            applicationTime: {
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                title: '申请时间',
            },
            title_two: {
                type: 'string',
                cellSpan: 3,
                widget: 'titleBar',
                className: 'mr_bot10_top48',
                props: {
                    label: '申请信息'
                }
            },
            estimateDeliveryTime: {
                title: '预计发货时间',
                type: 'string',
                cellSpan: 3,
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
            },
            applicationReason: {
                type: 'string',
                title: '申请原因',
                placeholder:
                    '请输入申请原因（800字符内）',
                // width: '100%',
                cellSpan: 3,
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
            },
        }
    }
    const onOK = useMemoizedFn(() => {
        footerList(taskState, true)
        onParamsHandler?.().then(async params => {
            completeTask(params)
                .then(() => {
                    message.success('提交成功')
                    onSubmit()
                }).catch((err) => {
                    if (err.response?.data?.popupType == 2 || err.popupType == 2) {
                        setModalData({
                            visible: true,
                            operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
                            failData: {
                                type: '操作',
                                title: '审批提前发货申请',
                                msg: err.response?.data?.msg || err?.msg,
                            }
                        })
                    }
                }).finally(() => {
                    footerList(taskState, false)
                })
        })
    })
    const debounceOnOK = _.debounce(onOK, 200)

    const footerList = useMemoizedFn((taskState?: Partial<TaskInfo> | undefined, loading?: boolean) => {
        if (!taskState?.taskName) {
            setFooterList(
                <Space size={16} className={modules['flex-end']}>
                    <Button type="primary" ghost onClick={() => onClose()}>
                        关闭
                    </Button>
                </Space>
            )
        } else {
            setFooterList(
                <Space size={16} className={modules['flex-end']}>
                    <Button type="primary" ghost onClick={() => onClose()}>
                        取消
                    </Button>
                    <Button type="primary" loading={loading} onClick={() => {
                        debounceOnOK()
                    }}>
                        提交
                    </Button>
                </Space>
            )
        }
    })
    const [modalData, setModalData] = useSetState<modalDataType>({
        visible: false,
        operateType: '',
        id: 0,
        failData: { title: '', msg: '', warningMsg: '', table: undefined }
    })
    const onModalClose = useMemoizedFn(() => {
        setModalData({ visible: false, operateType: '' })
    })

    const onAsyncInit = useMemoizedFn(async () => {
        let infos = {}
        let lists: any = []
        await getUserTaskState({ processInstanceId: drawerState?.processInstanceId })
            .then(({ data }) => {
                const [info] = data ?? []
                infos = info ? info : { processInstanceId: drawerState?.processInstanceId }
                taskState = info
                footerList(info)
            })

        await getTaskListPage({ processInstanceId: drawerState?.processInstanceId })
            .then(({ data }) => {
                lists = data?.map((col: object, index: number) => ({ ...col, key: index + 1 }))
            })
        onSetApprovalState?.({ ...infos, list: lists })
        toggle?.()
    })
    useEffect(() => {
        if (advanceDeliveryState.id) {
            formRef.current?.setValues({
                ...advanceDeliveryState,
                applicationTime: advanceDeliveryState?.applicationTime ? dayjs(advanceDeliveryState?.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '',
                estimateDeliveryTime: advanceDeliveryState?.estimateDeliveryTime ? dayjs(advanceDeliveryState?.estimateDeliveryTime).format('YYYY-MM-DD HH:mm:ss') : ''
            })
            if (drawerState?.processInstanceId) {
                onAsyncInit()
            } else {
                footerList()
                toggle?.()
            }
        } else {
            drawerState.open && toggle?.()
        }
    }, [advanceDeliveryState?.id, drawerState?.processInstanceId])
    return <>
        <FormRender
            className={modules.drawer_content}
            ref={formRef}
            colon={false}
            schema={formList}
            widgets={{ titleBar, SiteInput }}
        />
        <OperateModal {...modalData} onClose={onModalClose} />
    </>
}

export default drawerFormRender                          
