import { getOpptyDetail, getProjectIsRequired } from "@/api/consult/price"
import AnswerSelect from './answer-select'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from '@shared/deps/react'
import FormRender, { FormInstance } from "@/components/form-render"
import { StoreState } from '@/store'
import { useSelector } from "react-redux"
import { useMemoizedFn } from "@shared/deps/ahooks"
import { downLoadFileFromID } from "@/utils/common"
import { downLoadfile } from "@/api/consult/price/uncoded"
import FileShow from '@/components/file-show'

export default ({ dict, tabName, readonly = false, data, oppoInput, refForm }: { dict: any; data?: any; readonly: boolean; tabName: string; oppoInput?: any; refForm: any }) => {
    const { user } = useSelector((store: StoreState) => store.counter)
    const form = useRef<FormInstance>(null)
    const [oppoRequired, setOppoRequired] = useState<boolean>(false)
    const watch = {
        '#': (formData: object) => {
            console.log(formData)
        }
    }
    const ifGree = user.rootOrgId == 1

    useEffect(() => {
        getProjectIsRequired().then(res => {
            setOppoRequired(res.data)
        })
    }, [])

    useImperativeHandle(refForm, () => form.current)

    const typeRender = ({ value }: any) => <div>
        {dict?.consult_price_wbm_inquiry_type.find((i: any) => i.value == value)?.label}
    </div>

    const handleDownloadFile = useMemoizedFn(fileId => {
        downLoadFileFromID(fileId, data.attachmentFileName, downLoadfile)
    })

    const FileShowRender = ({ value }: any) => {
        return <FileShow
            onClick={(e) => handleDownloadFile(e.id)}
            showNum={1}
            file={value?.map((o: any) => ({ name: o.fileName, id: o.id }))}
            width={'360px'}
        ></FileShow>
    }
    const schema = useMemo(() => {
        return readonly ? {
            materialInfoAnsweringUserId: {
                title: '物料信息答疑联系人',
                type: 'html',
                hidden: true
            },
            materialInfoAnsweringUserName: {
                title: '物料信息答疑联系人',
                type: 'html',
                hidden: !ifGree
            },
            materialInfoAnsweringUserPhone: {
                title: '物料信息答疑联系人电话',
                type: 'html',
                hidden: !ifGree
            },
            opptyProjectName: {
                title: '关联项目',
                disabled: oppoInput ? false : true,
                type: 'html',
            },
            opptyProjectCode: {
                title: '项目编号',
                type: 'html',
            },
            inquiryDescription: {
                title: '询价说明',
                type: 'html',
                hidden: tabName != 'device',
                span: 24
            },
            opptyProjectAddress: {
                title: '项目地址',
                type: 'html',
            },
            inquiryCycle: {
                title: '询价周期(天)',
                type: 'html',
            },
            projectCycle: {
                title: '项目周期(天)',
                type: 'html',
            },
            projectInquiryBatch: {
                title: '项目询价批次',
                type: 'html',
            },
            inquiryType: {
                title: '询价类型',
                type: 'html',
                widget: 'typeRender',
            },
            attachmentFile: {
                title: '附件',
                widget: 'FileShow',
                props: {
                    downLoadFileFromID: handleDownloadFile,
                    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.dwg'
                }
            }
        } : {
            materialInfoAnsweringUserName: {
                type: 'html',
                hidden: true
            },
            materialInfoAnsweringUserId: {
                title: '物料信息答疑联系人',
                required: true,
                widget: 'AnswerSelect',
                hidden: !ifGree || tabName != 'uncoded',
                props: {
                    allowClear: true,
                    onSelect: (e: number, option: any) => {
                        form.current?.setValueByPath('materialInfoAnsweringUserPhone', option.mobile)
                    }
                }
            },
            materialInfoAnsweringUserPhone: {
                title: '物料信息答疑联系人电话',
                widget: 'text',
                hidden: !ifGree || tabName != 'uncoded',
            },
            opptyProjectName: {
                title: '关联项目',
                placeholder: '请选择',
                required: oppoRequired,
                widget: oppoInput ? 'OppoInput' : 'input',
                disabled: oppoInput ? false : true,
                type: 'string',
                props: {
                    addonAfter: '选择'
                }
            },
            opptyProjectCode: {
                title: '项目编号',
                type: 'html',
            },
            inquiryDescription: {
                title: '询价说明',
                type: 'string',
                widget: 'textArea',
                hidden: tabName != 'device',
                props: {
                    maxLength: 800
                },
                disabled: data.status == 23,
                span: 24
            },
            opptyProjectAddress: {
                title: '项目地址',
                type: 'html',
                hidden: tabName != 'uncoded',
            },
            inquiryCycle: {
                title: '询价周期(天)',
                placeholder: '请输入',
                required: true,
                type: 'number',
                widget: 'inputNumber',
                props: {
                    precision: 0,
                },
                min: 1,
                max: 9999,
                hidden: tabName != 'uncoded',
            },
            projectCycle: {
                title: '项目周期(天)',
                placeholder: '请输入',
                hidden: tabName != 'uncoded',
                required: true,
                type: 'number',
                props: {
                    precision: 0,
                },
                min: 1,
                max: 9999,
                widget: 'inputNumber',
            },
            projectInquiryBatch: {
                title: '项目询价批次',
                hidden: tabName != 'uncoded',
                placeholder: '请输入',
                required: true,
                type: 'string',
                widget: 'input',
                props: {
                    maxLength: 20
                }
            },
            inquiryType: {
                title: '询价类型',
                placeholder: '请选择',
                hidden: tabName != 'uncoded',
                widget: 'select',
                required: true,
                props: {
                    options: dict?.consult_price_wbm_inquiry_type
                },

            },
            attachmentFile: {
                title: '附件',
                widget: 'inlineUpload',
                hidden: tabName != 'uncoded',
                props: {
                    maxNum: 1,
                    // downLoad: true,
                    showDownload: true,
                    // isTiled:true,
                    singleDocumentMaxSize: 10,
                    allMaxSize: 10,
                    multiple: false,
                    // downloadFileFromID: handleDownloadFile,
                    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx,.zip,.dwg'
                }
            }
        }
    }, [data, readonly, oppoRequired])

    useEffect(() => {
        form?.current?.setValues(data)
    }, [data, readonly])
    return (
        <>
            <FormRender
                ref={form}
                watch={watch}
                validateTrigger={'onChange'}
                schema={{
                    type: 'object',
                    displayType: 'row',
                    labelWidth: 200,
                    fieldCol: 10,
                    column: 3,
                    colon: true,
                    properties: schema
                }}
                widgets={{ OppoInput: oppoInput, typeRender, AnswerSelect, FileShow: FileShowRender }}
            />
        </>
    )
}