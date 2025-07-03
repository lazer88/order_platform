import FormRender, { FormInstance, Schema, WidgetProps } from "@/components/form-render"
// import modules from '../const.module.scss'
import { useContext, useEffect, useMemo, useRef, useState } from '@shared/deps/react'
import TitleBar from "@/components/title-bar"
import { Button, Space, Tooltip, message } from '@shared/deps/antd'
import { SetState } from '@shared/deps/ahooks'
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import { AContext } from "@/components/approval"
import { TaskInfo } from "@/components/approval/interface"
import { ObjectMapStructure } from "@/utils/dict.handler"
import { getDictInfo } from "@/utils"
// import OperateModal from "../operate-modal"
import { useSetState } from '@shared/deps/ahooks'
import dayjs from '@shared/deps/dayjs'
import { getStatusColor } from "./const"
import { completeTask } from "@/api/finance/price-apply"
import { drawerStateType, modalDataType } from "@/views/finance/price-apply/components/interface"
import { ModalTypeEnum } from "@/views/finance/price-apply/components/const"
import OperateModal from "@/views/finance/price-apply/components/operate-modal"
import { showStringByLength } from "@/utils/common"

interface props {
    onUpdateConfig: SetState<Partial<PContextProps>>
    drawerState: drawerStateType
    setDrawerState: Function
    setFooterList: Function
    advanceDeliveryState: any
    pageClose: Function
    onSubmit?: Function
}
const dict = await getDictInfo(`finance_price_application_advance_delivery_application_status`, false, ObjectMapStructure)

const drawerFormRender = (props: props) => {
    const { onUpdateConfig, drawerState, setDrawerState, setFooterList, advanceDeliveryState, pageClose, onSubmit } = props
    const { toggle, onAsyncInit, getApprovalParams, } = useContext(AContext)
    const formRef = useRef<FormInstance>(null)

    const [loading, setLoading] = useState(false)

    const titleBar = (props: any) => <TitleBar style={{ marginBottom: '0px' }} label={<span style={{ fontWeight: 'bold' }}>{props.label}</span>} />
    const SiteInput = ({ readOnly, value, ...rest }: WidgetProps) => {
        if (rest.schema.title === '状态') {
            return <div>
                <span style={{ color: getStatusColor(advanceDeliveryState?.status ?? 0), fontWeight: 600 }}>{dict?.finance_price_application_advance_delivery_application_status[advanceDeliveryState?.status ?? 0]}</span>
                {/* {advanceDeliveryState?.status == 22 ? <span style={{ fontSize: '12px', color: '#666666', marginLeft: '8px' }}>({showStringByLength(advanceDeliveryState?.processInstanceName, 8)})</span> : null} */}
            </div>
        } else if (rest.schema.title === '申请人') {
            return value && value?.length ? <Tooltip placement="top" title={value} color="#fff" styles={{
                                body: { color: '#333' }
                            }}>
                {value.slice(0, 5)}...
            </Tooltip> : ''
        } else {
            return value ?? ''
        }
    }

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
    const footerList = (taskState?: Partial<TaskInfo> | undefined) => {
        if (!taskState?.taskName) {
            setFooterList(
                <Space size={16} style={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
                    <Button type="primary" ghost onClick={() => pageClose()}>
                        关闭
                    </Button>
                </Space>
            )
        } else {
            setFooterList(
                <Space size={16} style={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
                    <Button type="primary" ghost onClick={() => pageClose()}>
                        取消
                    </Button>
                    <Button type="primary" loading={loading} onClick={() => {
                        getApprovalParams?.().then(async params => {
                            setLoading(true)
                            completeTask(params)
                                .then(() => {
                                    message.success('提交成功')
                                    onSubmit && onSubmit()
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
                                }).finally(() => setLoading(false))
                        })
                    }}>
                        提交
                    </Button>
                </Space>
            )
        }
    }
    const [modalData, setModalData] = useSetState<modalDataType>({
        visible: false,
        operateType: '',
        id: 0,
        failData: { title: '', msg: '', warningMsg: '', table: undefined }
    })
    const onClose = () => {
        setModalData({ visible: false, operateType: '' })
    }
    useEffect(() => {
        if (advanceDeliveryState?.id) {
            formRef.current?.setValues({
                ...advanceDeliveryState,
                applicationTime: advanceDeliveryState?.applicationTime ? dayjs(advanceDeliveryState?.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '',
                estimateDeliveryTime: advanceDeliveryState?.estimateDeliveryTime ? dayjs(advanceDeliveryState?.estimateDeliveryTime).format('YYYY-MM-DD HH:mm:ss') : ''
            })
            if (advanceDeliveryState?.processInstanceId) {
                onAsyncInit?.()
                    .then(res => {
                        footerList(res)
                    }).finally(() => toggle?.())
            } else {
                footerList()
                toggle?.()
            }
        } else {
            drawerState.open && toggle?.()
        }
    }, [advanceDeliveryState?.id])
    return <>
        <FormRender
            // className={modules.drawer_content}
            ref={formRef}
            colon={false}
            schema={formList}
            widgets={{ titleBar, SiteInput }}
        />
        <OperateModal {...modalData} onClose={onClose} />
    </>
}

export default drawerFormRender                          
