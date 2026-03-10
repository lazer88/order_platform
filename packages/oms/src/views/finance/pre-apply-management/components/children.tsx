import FormRender, { FormInstance, WidgetProps } from "@/components/form-render"
import { approvalSchema, optionView } from '@shared/src/views/consult-hvac/config'
import { useContext, useEffect, useRef, useState } from "@shared/deps/react"
import dayjs from "@shared/deps/dayjs"
import InlineUpload from '@/components/form-render/components/inline-upload'
import { getFileCustomName } from '../../price-apply/components/const'
import ContractFileRender from '@shared/src/views/pre-apply/components/contract-file-render'

import { completeTask, queryTaskFormFieldPermission } from "@/api/finance/price-apply"
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { AContext } from "@/components/approval"
import { todoTaskType } from "@/views/approval/finance-price-application/view/interface"
import { message, Typography } from "@shared/deps/antd"
import { getDictInfo, ReactBus, showStringByLength } from "@/utils/common"
import modules from '../../../consult/consult-hvac/index.module.scss'
import { getApprovalDetail } from "@/api/finance/forecast/delay-apply"
import { modalDataType } from "@shared/src/views/pre-apply/apply-change-approve/interface"
import { ModalTypeEnum } from "@shared/src/views/pre-apply/apply-change-approve/const"
import OperateModal from "@shared/src/views/pre-apply/apply-change-approve/components/operate-modal"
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
    const [modalData, setModalData] = useSetState<modalDataType>({
		visible: false,
		operateType: '',
		id: 0,
		failData: { title: '', msg: '', warningMsg: '', table: undefined }
	})
	const onModalClose = () => {
		setModalData({ visible: false, operateType: '' })
	}
    const delayApprovalSchema = (todoTask: any) => ({
        type: 'object',
        column: 3,
        // colon: true,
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
                default: 1,
                readOnlyWidget: 'optionView',
                required: true,
                readOnly: !todoTask?.editableFieldTags?.includes('extensionDays') &&!todoTask?.editableFieldTags?.includes('extensionDate')  ,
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
                readOnlyWidget: 'html',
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
                readOnlyWidget: 'html',
                hidden: `{{formData.extensionMode != 2}}`,
                dependencies: ['endTimeBeforeExtension'],
                props: {
                    disabledDate: (current: any,) => {
                        const today = dayjs()
                        const max = state.endTimeBeforeExtension && today.isBefore(dayjs(state.endTimeBeforeExtension)) ? dayjs(state.endTimeBeforeExtension): dayjs()
                        return current && current <  dayjs(max).subtract(0, 'days')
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
            contractFileVO: {
                type: 'string',
                title: '补充合同',
                hidden: `{{formData.sceneType == 2}}`,
                widget: 'ContractFileRender',
                readOnlyWidget: 'ContractFileRender',
                span: 24,
            },
            extensionClassification: {
                title: '延期类别',
                type: 'number',
                widget: 'select',
                placeholder: '请选择',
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
                span: 16,
                props: {
                    maxLength: 100
                }
            },
        }
    })
    const handleSubmit = (state: any, todoTask: any) => {
        const businessData: Record<string, string | number> = {}
        onParamsHandler?.().then(async params => {
            const { actionType } = params
            businessData.actionType = actionType ?? 0 // 后端要求-传值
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
                    onClose? onClose(true) :ReactBus.$emit('closeCurrentPage')
                }
            }).catch(err => {
				if (err.response?.data?.popupType == 2 || err.popupType == 2) {
					setModalData({
						visible: true,
						operateType: ModalTypeEnum.NEW_OPERATE_FAIL_TABLE,
						failData: {
							type: '操作',
							title: '审批延期申请',
							msg: err.response?.data?.msg || err?.msg
						}
					})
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
            const data = {
                ...res.data,
                extensionMode: res.data.extensionMode.toString() ?? undefined,
                endTimeBeforeExtension: res.data.endTimeBeforeExtension ? dayjs(res.data.endTimeBeforeExtension).format('YYYY-MM-DD HH:mm:ss') : '--',
                applicationTime: res.data.applicationTime ? dayjs(res.data.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--',
                replyTime: res.data.replyTime ? dayjs(res.data.replyTime).format('YYYY-MM-DD HH:mm:ss') : '--',
                extensionDate: res.data.extensionDate ? dayjs(res.data.extensionDate).format('YYYY-MM-DD') : undefined
            }
            formRef.current?.setValues(data)
            setState(data)
            formRef.current?.setSchemaByPath('contractFileVO', {
                props: {
                    supplementaryContractOption: res.data.supplementaryContractOption,
                    contractName: res.data.contractName,
                    contractId: res.data.contractId,
                    contractOption: res.data.contractOption
                }
            })
            const fileTransfer = (list: any) => list ? JSON.parse(list).map((i: { name: string; src: string }) => ({ ...i, fileName: i.name, fileUrl: i.src, ossUrl: i.src })) : []
        })
        init()
    }, [id, processInstanceId])
    const viewDetail = ({ value }: { value: string }) => {
        return <div><Typography.Link onClick={() => {
            const p = btoa(
                encodeURIComponent(
                    JSON.stringify({
                        to: '/finance/pre-apply-management/pre-apply/view',
                        options: {
                            state: {
                                id: state?.forecastQuotationId ?? 0,
                                type: 'view'
                            }
                        }
                    })
                )
            )
            window.open(`/admin/url-handler?p=${p}`)
        }}>{value}</Typography.Link></div>
    }

    return <div className={modules['consult-hvac']}>
        <FormRender
            ref={formRef}
            schema={delayApprovalSchema(todoTask)}
            widgets={{ optionView, viewDetail, ContractFileRender }}
        />
        <OperateModal {...modalData} onClose={onModalClose} />
    </div>
}