import FormRender, { FormInstance, WidgetProps } from "@/components/form-render"
import { approvalSchema, optionView } from '@shared/src/views/consult-hvac/config'
import { useContext, useEffect, useRef, useState } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import InlineUpload from '@/components/form-render/components/inline-upload'
import { getFileCustomName } from '../../price-apply/components/const'
import { getOpptyProjectInfoDetail } from "@/api/consult/technical"
import { completeTask, queryTaskFormFieldPermission } from "@/api/finance/price-apply"
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { AContext } from "@/components/approval"
import { todoTaskType } from "@/views/approval/finance-price-application/view/interface"
import { message, Typography } from "@shared/deps/antd"
import { getDictInfo, ReactBus, showStringByLength } from "@/utils/common"
import modules from '../../../consult/consult-hvac/index.module.scss'
import { getApprovalDetail } from "@/api/finance/forecast/delay-apply"
import { downloadLargeFile } from "@shared/src/views/price-apply/config"
import { STRUCTURE } from "@/utils/dict.handler"

const dict = await getDictInfo(
    `finance_forecast_quotation_scene_type,finance_forecast_quotation_extension_application_extension_mode,finance_price_application_extension_application_extension_mode`,
)
export default ({ id, onUpdateConfig, onClose }: any) => {
    const formRef = useRef<FormInstance>(null)
    const [state, setState] = useState<any>()
    const {
        taskId,
        onAsyncInit,
        onParamsHandler,
        taskKey,
        processInstanceId,
    } = useContext(AContext)
    const [todoTask, setTodoTask] = useSetState<Partial<todoTaskType>>({})
    const [fileDownStatus, setFileDownStatus] = useState(true)
    const downloadLargeFilefn = useMemoizedFn((val: { ossUrl: string, name: string }) => {
        if (fileDownStatus) {
            setFileDownStatus(false)
            downloadLargeFile({ fileUrl: val.ossUrl, fileName: val.name })
                .finally(() => {
                    setFileDownStatus(true)
                })
        } else {
            message.warning('文件下载中，请稍后')
        }
    })

        const SiteInput = useMemoizedFn(({ readOnly, value, ...rest }: WidgetProps) => {
            if (rest?.schema?.props?.render) {
                return rest?.schema?.props?.render(value)
            } else {
                return value ?? ''
            }
        })
    const delayApprovalSchema = (todoTask: any) => ({
        type: 'object',
        column: 3,
        colon: true,
        labelWidth: 140,
        displayType: 'row',
        properties: {
            title1: {
                type: 'string',
                widget: 'titleBar',
                readOnlyWidget: 'titleBar',
                span: 24,
                props: {
                    label: '预报单'
                }
            },
            priceCode: {
                title: '价格编号',
                type: 'string',
                widget: 'viewDetail',
            },
            sceneType: {
                title: '场景类型',
                widget: 'optionView',
                props: {
                    options: dict?.finance_forecast_quotation_scene_type
                }
            },
            replyTime: {
                title: '批复日期',
                widget: 'html',
            },
            extensionNum: {
                title: '已延期次数',
                widget: 'html',
            },
            opptyProject: {
                type: 'string',
                widget: 'titleBar',
                readOnlyWidget: 'titleBar',
                span: 24,
                props: {
                    label: '基本信息'
                }
            },
            applicantName: {
                title: '申请人',
                type: 'string',
                widget: 'html',
            },
            applicationTime: {
                title: '申请时间',
                type: 'string',
                widget: 'html',
            },
            opptyProjectId: {
                type: 'string',
                widget: 'titleBar',
                readOnlyWidget: 'titleBar',
                span: 24,
                props: {
                    label: '申请信息'
                }
            },
            extensionMode: {
                title: '延期方式',
                type: 'number',
                widget: 'radio',
                readOnlyWidget: 'optionView',
                required: true,
                readOnly: !todoTask?.editableFieldTags?.includes('extensionDays') &&!todoTask?.editableFieldTags?.includes('extensionDate')  ,
                hidden: !(todoTask?.visibleFieldTags?.includes('extensionDays') ||todoTask?.visibleFieldTags?.includes('extensionDate')),
                props: {
                    options: dict?.finance_forecast_quotation_extension_application_extension_mode
                }
            },
            extensionDays: {
                title: '延期时间（天）',
                required: true,
                widget: 'inputNumber',
                type: 'number',
                max: 365,
                min: 1,
                readOnly: !todoTask?.editableFieldTags?.includes('extensionDays'),
                hidden: `{{formData.extensionMode != 1}}`,
                props: {
                    precision: 0,
                }
            },
            extensionDate: {
                title: '延期日期',
                widget: 'datePicker',
                required: true,
                readOnly: !todoTask?.editableFieldTags?.includes('extensionDate'),
                hidden: `{{formData.extensionMode != 2}}`,
                dependencies: ['endTimeBeforeExtension'],
                props: {
                    disabledDate: (current: any,) => {
                        const arr = [state.endTimeBeforeExtension,  dayjs()]
                        const max =Math.max(...arr)
                        return current && current <  dayjs(max).subtract(1, 'days')
                    }
                }
            },
            endTimeBeforeExtension: {
                title: '延期前有效期',
                type: 'string',
                widget: 'html',
            },
            applicationReason: {
                title: '申请原因',
                type: 'string',
                widget: 'html',
                span: 24
            },
            projectCode: {
                type: 'string',
                title: '补充合同',
                widget: 'SiteInput',
                readOnlyWidget: 'SiteInput',
                props: {
                    render: () => {
                        const { supplementaryContractOption, contractFileVO, contractName } = state ?? {}
                        const { id, name } = contractFileVO ?? {}
                        if (supplementaryContractOption === 3) {
                            return <>{'已有合同'}</>
                        } else {
                            if (supplementaryContractOption === 1) {
                                // 关联合同
                                return (
                                    <div>
                                        <span>合同名称: </span>
                                        <span> {showStringByLength(contractName ?? '', 12)}</span>
                                    </div>
                                )
                            } else {
                                return id ? (
                                    <div style={{ width: '100%' }}>
                                        <span>合同文件: </span>
                                        <div style={{ display: 'inline-block', width: '260px' }}>
                                            <InlineUpload
                                                maxNum={1}
                                                singleMaxSize={10}
                                                singleDocumentMaxSize={100}
                                                allMaxSize={100}
                                                value={
                                                    id
                                                        ? [
                                                            {
                                                                name: name ?? '',
                                                                customName: getFileCustomName(name ?? ''),
                                                                size: 0,
                                                                id: id,
                                                                src: ''
                                                            }
                                                        ]
                                                        : undefined
                                                }
                                                downloadFileFromID={(id: number) => {
                                                    downloadLargeFilefn(contractFileVO)
                                                    // financeFileDownLoad(id).then(({ data }) => {
                                                    // 	downloadFileFromStream(data, name ?? '')
                                                    // })
                                                }}
                                                disabled
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    '--'
                                )
                            }
                        }
                    }
                }
            },
            extensionClassification: {
                title: '延期类别',
                type: 'number',
                widget: 'select',
                required: todoTask?.editableFieldTags?.includes('extensionClassification'),
                hidden: !todoTask?.visibleFieldTags?.includes('extensionClassification'),
                readOnly: !todoTask?.editableFieldTags?.includes('extensionClassification'),
                props: {
                    options: [
                        { label: '普通延期', value: 1 },
                        { label: '特殊延期', value: 2 }
                    ]
                }
            },
            extensionRemark: {
                title: '延期备注',
                type: 'string',
                hidden: !todoTask?.visibleFieldTags?.includes('extensionRemark'),
                widget: !todoTask?.editableFieldTags?.includes('extensionClassification') ? 'html' : 'input',
                span: 16
            },
        }
    })
    const handleSubmit = (state: any, todoTask: any) => {
        const businessData: Record<string, string | number> = {}
        onParamsHandler?.().then(async params => {
            const { actionType } = params
            const values = actionType === 1 ? await formRef.current?.validateFields() : formRef.current?.getValues()
            if (
								todoTask?.editableFieldTags?.includes('extensionDate') ||
								todoTask?.editableFieldTags?.includes('extensionDays')
							) {
								businessData.extensionMode = values.extensionMode
								if (values.extensionMode == 1) {
									businessData.extensionDays = values.extensionDays
								}
								if (values.extensionMode == 2) {
									businessData.extensionDate = values.extensionDate
								}
							}
							todoTask?.editableFieldTags?.includes('extensionClassification')
								? (businessData.extensionClassification = values.extensionClassification)
								: null
							todoTask?.editableFieldTags?.includes('extensionRemark')
								? (businessData.extensionRemark = values.extensionRemark)
								: null
            completeTask({...params, businessDataJson: JSON.stringify(businessData)
            }).then(res => {
                if (res.data) {
                    message.success('提交成功')
                    onClose? onClose() :ReactBus.$emit('closeCurrentPage')
                }
            })
        })

    }

    useEffect(() => {
        const params = taskKey
            ? {
                okButtonProps: {
                    onClick: () => handleSubmit(state, todoTask)
                },
                cancelButtonProps: {
                    value: undefined,
                    onClick: () => onClose ? onClose() : ReactBus.$emit('closeCurrentPage')
                }
            }
            : {
                okButtonProps: {
                    show: false
                },
                cancelButtonProps: {
                    value: '关闭',
                    onClick: () => onClose ? onClose() : ReactBus.$emit('closeCurrentPage')
                }
            }
        onUpdateConfig?.(params)
    }, [taskKey, todoTask, state])

    const init = () => {
        if (processInstanceId) {
            queryTaskFormFieldPermission({
                processInstanceId,
                taskKey
            })
                .then(({ data }) => {
                    const { invisibleFieldTags, visibleFieldTags, editableFieldTags, uneditableFieldTags } = data
                    setTodoTask({
                        taskId,
                        invisibleFieldTags,
                        visibleFieldTags,
                        editableFieldTags,
                        uneditableFieldTags
                    })
                })
        } else {
            onAsyncInit?.()
        }
    }

    useEffect(() => {
        getApprovalDetail(id).then(res => {
            const data = res.data
            formRef.current?.setValues({
                ...data,
                endTimeBeforeExtension: res.data.endTimeBeforeExtension ? dayjs(res.data.endTimeBeforeExtension).format('YYYY-MM-DD hh:mm:ss') : '--',
                applicationTime: res.data.applicationTime ? dayjs(res.data.applicationTime).format('YYYY-MM-DD hh:mm:ss') : '--',
                replyTime: res.data.replyTime ? dayjs(res.data.replyTime).format('YYYY-MM-DD hh:mm:ss') : '--'
            })
            setState({
                ...data,
                endTimeBeforeExtension: res.data.endTimeBeforeExtension ? dayjs(res.data.endTimeBeforeExtension).format('YYYY-MM-DD hh:mm:ss') : '--',
                applicationTime: res.data.applicationTime ? dayjs(res.data.applicationTime).format('YYYY-MM-DD hh:mm:ss') : '--',
                replyTime: res.data.replyTime ? dayjs(res.data.replyTime).format('YYYY-MM-DD hh:mm:ss') : '--'

            })
            const fileTransfer = (list: any) => list ? JSON.parse(list).map((i: { name: string; src: string }) => ({ ...i, fileName: i.name, fileUrl: i.src, ossUrl: i.src })) : []
        })
        init()
    }, [id, processInstanceId])
    const viewDetail = ({ value }: { value: string }) => {
        return <Typography.Link onClick={() => {
            const p = btoa(
                encodeURIComponent(
                    JSON.stringify({
                        to: '/finance/pre-apply-management/pre-apply/view',
                        options: {
                            state: {
                                id: state?.forecastQuotationId ?? 0,
                            }
                        }
                    })
                )
            )
            window.open(`/admin/url-handler?p=${p}`)
        }}>{value}</Typography.Link>
    }
    return <div className={modules['consult-hvac']}>
        <FormRender
            ref={formRef}
            schema={delayApprovalSchema(todoTask)}
            widgets={{ optionView, viewDetail, SiteInput }}
        />
    </div>
}