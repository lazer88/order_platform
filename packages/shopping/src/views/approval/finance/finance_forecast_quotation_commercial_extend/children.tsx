import FormRender, { FormInstance, Schema, WidgetProps } from "@/components/form-render"
import modules from '@/views/finance/price-apply/components/const.module.scss'
import { useContext, useEffect, useRef } from '@shared/deps/react'
import TitleBar from "@/components/title-bar"
import { Button, Space, Tooltip, message, Typography } from '@shared/deps/antd'
import { SetState, useSetState } from '@shared/deps/ahooks'
import { PContextProps } from "@/views/approval/finance-price-application/view/interface"
import { AContext } from "@/components/approval"
import { TaskInfo } from "@/components/approval/interface"
import OperateModal from "@/views/finance/pre-apply/components/operate-modal"
import { completeTask, financeFileDownLoad, queryTaskFormFieldPermission } from "@/api/finance/price-apply"
import dayjs from '@shared/deps/dayjs'
import { drawerStateType, modalDataType, todoTaskType } from "@/views/finance/price-apply/components/interface"
import { getFileCustomName, ModalTypeEnum } from "@/views/finance/price-apply/components/const"
import { downloadFileFromStream, showStringByLength } from "@/utils/common"
import InlineUpload from "@/components/form-render/components/inline-upload"
import { REG_EXP } from "@/const"
import { getDictInfo } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
import { RangePickerProps } from '@shared/deps/antd'

const dict = await getDictInfo(
    `finance_forecast_quotation_extension_application_extension_mode,finance_forecast_quotation_scene_type,finance_forecast_quotation_extension_application_supplementary_contract_option,finance_price_application_extension_classification`,
    false,
    ObjectMapStructure,
    true
)
interface props {
    onUpdateConfig: SetState<Partial<PContextProps>>
    drawerState: drawerStateType
    setDrawerState: Function
    setFooterList: Function
    onClose: Function
    onSubmit: Function
    extensionState: any
}
const drawerFormRender = (props: props) => {
    const { drawerState, setFooterList, extensionState, onClose, onSubmit } = props
    const { toggle, onAsyncInit, getApprovalParams, } = useContext(AContext)
    const formRef = useRef<FormInstance>(null)
    const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})

    const [taskState, setTaskState] = useSetState<{ loading: boolean, state: Partial<TaskInfo> | undefined }>({
        loading: false,
        state: {}
    })

    const disabledDate: RangePickerProps['disabledDate'] = current => {
        if (dayjs().valueOf() > extensionState?.endTimeBeforeExtension) {
            return current && current < dayjs().endOf('day')
        } else {
            return current && current < dayjs(extensionState?.endTimeBeforeExtension).endOf('day')
        }
    }

    const titleBar = (props: any) => <TitleBar style={{ marginBottom: '0px' }} label={<span style={{ fontWeight: 'bold' }}>{props.label}</span>} />

    const SiteInput = ({ readOnly, value, ...rest }: WidgetProps) => {
        if (rest?.schema?.props?.render) {
            return rest?.schema?.props?.render(value)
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
            title_price: {
                type: 'string',
                cellSpan: 3,
                className: 'mr_bot_10',
                props: {
                    label: '价格申请单'
                },
                widget: 'titleBar'
            },
            priceCode: {
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                title: '价格编号',
                props: {
                    render: () =>
                        <Typography.Link
                            onClick={() => {
                                const p = btoa(
                                    encodeURIComponent(
                                        JSON.stringify({
                                            to: '/finance/pre-apply/view',
                                            options: {
                                                state: {
                                                    id: extensionState?.forecastQuotationId ?? 0,
                                                    type: "view"
                                                }
                                            }
                                        })
                                    )
                                )
                                window.open(`/url-handler?p=${p}`)
                            }}
                        >{extensionState?.priceCode ?? ''}</Typography.Link>
                }
            },
            sceneType: {
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                title: '场景类型',
                props: {
                    render: (val: string) => <>{dict?.finance_forecast_quotation_scene_type?.[extensionState?.sceneType]}</>
                }
            },
            replyTime: {
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                title: '批复日期'
            },
            extensionNum: {
                type: 'string',
                widget: 'SiteInput',
                cellSpan: 2,
                readOnlyWidget: 'SiteInput',
                title: '已延期次数',
            },
            title_one: {
                type: 'string',
                cellSpan: 3,
                className: 'mr_bot10_top48',
                props: {
                    label: '基础信息'
                },
                widget: 'titleBar'
            },
            applicantName: {
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                title: '申请人',
                props: {
                    render: (value: string) => {
                        return value && value?.length ? <Tooltip placement="top" title={value} color="#fff" styles={{
                            body: { color: '#333' }
                        }}>
                            {value.slice(0, 5)}...
                        </Tooltip> : ''
                    }
                }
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
            lookExtensionMode: {
                title: '延期方式',
                type: 'string',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                hidden: todoTask?.editableFieldTags?.includes('extensionDays') || todoTask?.editableFieldTags?.includes('extensionDate'),
                props: {
                    render: () => <>{extensionState?.extensionMode ? dict?.finance_forecast_quotation_extension_application_extension_mode?.[extensionState?.extensionMode] : ''}</>
                }
            },
            extensionMode: {
                title: '延期方式',
                type: 'string',
                widget: 'radio',
                className: 'col_333',
                hidden: !(todoTask?.editableFieldTags?.includes('extensionDays') || todoTask?.editableFieldTags?.includes('extensionDate')),
                rules: [
                    {
                        required: true,
                        message: '请选择延期方式'
                    },
                ],
                props: {
                    options: dict?.map?.finance_forecast_quotation_extension_application_extension_mode
                }
            },
            lookExtensionDays: {
                title: '延期时间(天)',
                type: 'string',
                hidden: todoTask?.editableFieldTags?.includes('extensionDays') ? true : `{{ formData.extensionMode !== 1 }}`,
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                props: {
                    render: () => <>{extensionState?.extensionDays}</>
                }
            },
            extensionDays: {
                title: '延期时间(天)',
                className: 'col_333',
                type: 'string',
                hidden: todoTask?.editableFieldTags?.includes('extensionDays') ? `{{ formData.extensionMode !== 1 }}` : true,
                placeholder: '请输入',
                widget: 'inputNumber',
                rules: [
                    {
                        required: true,
                        message: '请填写延期时间'
                    },
                ],
                props: {
                    max: 365,
                    min: 1,
                    precision: 0
                }
            },
            lookExtensionDate: {
                title: '延期日期',
                type: 'string',
                hidden: todoTask?.editableFieldTags?.includes('extensionDate') ? true : `{{ formData.extensionMode !== 2 }}`,
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                props: {
                    render: () => <>{extensionState?.extensionDate ? dayjs(extensionState?.extensionDate).format('YYYY-MM-DD') : ''}</>
                }
            },
            extensionDate: {
                title: '延期日期',
                type: 'string',
                widget: 'datePicker',
                className: 'col_333',
                hidden: todoTask?.editableFieldTags?.includes('extensionDate') ? `{{ formData.extensionMode !== 2 }}` : true,
                rules: [
                    {
                        required: true,
                        validator: (_: any, value: string) => {
                            if (value) {
                                if (dayjs(value).valueOf() > extensionState?.endTimeBeforeExtension) {
                                    return true
                                } else {
                                    throw new Error('只能选择延期前有效期往后日期')
                                }
                            } else {
                                throw new Error('请选择延期日期')
                            }
                        },
                    },
                ],
                props: {
                    disabledDate: disabledDate
                }
            },
            endTimeBeforeExtension: {
                title: '延期前有效期',
                type: 'string',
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
                props: {
                    render: (value: string) => <div style={{ width: '100%' }}>
                        <div
                            style={{
                                wordWrap: 'break-word',
                                lineHeight: '22px'
                            }}
                        >
                            {value ?? ''}</div></div>
                }
            },
            contractInfo: {
                title: '补充合同',
                type: 'string',
                cellSpan: 3,
                widget: 'SiteInput',
                hidden: `{{ formData.sceneType == 2 }}`,
                readOnlyWidget: 'SiteInput',
                props: {
                    render: () => {
                        const { supplementaryContractOption, contractFileVO, contractName, contractOption } = extensionState ?? {}
                        const { id, name, } = contractFileVO ?? {}
                        const nameShowRender = (title: string) => <div>
                            <span>{title}: </span>
                            <span> {showStringByLength(contractName ?? '', 12)}</span>
                        </div>
                        const fileShowRender = (title: string) => {
                            return id ? <div style={{ width: '100%' }}>
                                <span>{title}: </span>
                                <div style={{ display: 'inline-block', width: '260px' }}>
                                    <InlineUpload
                                        maxNum={1}
                                        singleMaxSize={10}
                                        singleDocumentMaxSize={100}
                                        allMaxSize={100}
                                        style={{ display: 'flex' }}
                                        value={id ? [
                                            {
                                                name: name ?? '',
                                                customName: getFileCustomName(name ?? ''),
                                                size: 0,
                                                id: id,
                                                src: ''
                                            }
                                        ] : undefined}
                                        downloadFileFromID={(id: number) => {
                                            financeFileDownLoad(id).then(({ data }) => {
                                                downloadFileFromStream(data, name ?? '')
                                            })
                                        }}
                                        disable />
                                </div>
                            </div> : '--'
                        }
                        if (supplementaryContractOption === 3) {
                            if (contractOption === 1) {
                                return nameShowRender('已有合同')
                            } else if (contractOption === 2) {
                                return fileShowRender('已有合同')
                            } else {
                                return '--'
                            }
                        } else {
                            if (supplementaryContractOption === 1) { // 关联合同
                                return nameShowRender('关联合同')
                            } else {
                                return fileShowRender('合同文件')
                            }
                        }
                    }
                }
            },
            extensionClassification: {
                title: '延期类别',
                className: 'col_333',
                type: 'string',
                hidden: todoTask?.editableFieldTags?.includes('extensionClassification') ? false : true,
                placeholder: '请选择',
                widget: 'select',
                rules: [
                    {
                        required: true,
                        message: '请选择延期类别'
                    },
                ],
                props: {
                    options: [{ label: '普通延期', value: 1 }, { label: '特殊延期', value: 2 }]
                }
            },
            lookExtendType: {
                title: '延期类别',
                type: 'string',
                hidden: todoTask?.editableFieldTags?.includes('extensionClassification') ? true : todoTask?.visibleFieldTags?.includes('extensionClassification') ? false : true,
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                props: {
                    render: () => <>{extensionState?.extensionClassification ? dict?.finance_price_application_extension_classification?.[extensionState?.extensionClassification] : '--'}</>
                }
            },
            extensionRemark: {
                title: '延期备注',
                type: 'string',
                hidden: todoTask?.editableFieldTags?.includes('extensionRemark') ? false : true,
                className: 'col_333',
                widget: 'input',
                placeholder: '请输入',
                cellSpan: 2,
                props: {
                    maxLength: 100
                },
                rules: [
                    {
                        validator: (_: any, value: string) => {
                            if (value && (!REG_EXP[7].test(value) || /\s+/g.test(value))) {
                                throw new Error('请输入中英文、数字、标点符号、特殊符号')
                            } else {
                                return true
                            }
                        },
                    }]
            },
            lookExtendNotes: {
                title: '延期备注',
                type: 'string',
                hidden: todoTask?.editableFieldTags?.includes('extensionRemark') ? true : todoTask?.visibleFieldTags?.includes('extensionRemark') ? false : true,
                cellSpan: 2,
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                props: {
                    render: () => <>{extensionState?.extensionRemark ? extensionState?.extensionRemark : '--'}</>
                }
            },
        }
    }

    const [modalData, setModalData] = useSetState<modalDataType>({
        visible: false,
        operateType: '',
        id: 0,
        failData: { title: '', msg: '', warningMsg: '', table: undefined }
    })
    const onModalClose = () => {
        setModalData({ visible: false, operateType: '' })
    }

    const onOK = () => {
        const businessData: Record<string, string | number> = {}
        getApprovalParams?.().then(async params => {
            if (params.actionType === 1) {
                businessData.actionType = params?.actionType ?? 0 // 后端要求-传值
                formRef.current?.validateFields().then((val) => {
                    if (todoTask?.editableFieldTags?.includes('extensionDate') || todoTask?.editableFieldTags?.includes('extensionDays')) {
                        businessData.extensionMode = val.extensionMode
                        if (val.extensionMode == 1) {
                            businessData.extensionDays = val.extensionDays
                        }
                        if (val.extensionMode == 2) {
                            businessData.extensionDate = val.extensionDate
                        }
                    }
                    todoTask?.editableFieldTags?.includes('extensionClassification') ? businessData.extensionClassification = val.extensionClassification : null
                    todoTask?.editableFieldTags?.includes('extensionRemark') ? businessData.extensionRemark = val.extensionRemark : null
                    setCompleteTask({ ...params, businessDataJson: JSON.stringify(businessData), })
                }).catch((err) => {
                    err?.errorFields?.[0].errors && message.error(err?.errorFields?.[0].errors)
                })
            } else {
                setCompleteTask(params)
            }
        })
    }

    const setCompleteTask = (params: object) => {
        setTaskState({ loading: true })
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
                            title: '审批延期申请',
                            msg: err.response?.data?.msg || err?.msg,
                        }
                    })
                }
            }).finally(() => {
                setTaskState({ loading: false })
            })
    }

    useEffect(() => {
        if (extensionState?.id) {
            const { applicationTime, endTimeBeforeExtension } = extensionState
            formRef.current?.setValues({
                ...extensionState,
                applicationTime: applicationTime ? dayjs(applicationTime).format('YYYY-MM-DD HH:mm:ss') : '',
                endTimeBeforeExtension: endTimeBeforeExtension ? dayjs(endTimeBeforeExtension).format('YYYY-MM-DD HH:mm:ss') : '',
                replyTime: extensionState?.replyTime ? dayjs(extensionState?.replyTime).format('YYYY-MM-DD HH:mm:ss') : '',
                extensionClassification: extensionState?.extensionClassification > 0 ? extensionState?.extensionClassification : undefined,
                extensionDate: extensionState?.extensionDate ? dayjs(extensionState?.extensionDate).format('YYYY-MM-DD') : undefined,
            })
            if (extensionState?.processInstanceId) {
                toggle?.()
                onAsyncInit?.()
                    .then(res => {
                        if (res?.processInstanceId || extensionState?.processInstanceId) {
                            queryTaskFormFieldPermission({
                                processInstanceId: res?.processInstanceId || extensionState?.processInstanceId,
                                taskKey: res?.taskKey
                            }).then(({ data }) => {
                                const { invisibleFieldTags, uneditableFieldTags, visibleFieldTags, editableFieldTags } = data
                                setTodoTask({
                                    taskKey: res?.taskKey,
                                    invisibleFieldTags,
                                    uneditableFieldTags,
                                    visibleFieldTags,
                                    editableFieldTags
                                })
                            }).finally(() => setTaskState({ state: res }))
                        }
                    }).finally(() => toggle?.())
            }
        }
    }, [extensionState?.id])

    useEffect(() => {
        if (!taskState?.state?.taskName) {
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
                    <Button type="primary" loading={taskState.loading} onClick={() => {
                        onOK()
                    }}>
                        提交
                    </Button>
                </Space>
            )
        }
    }, [taskState])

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