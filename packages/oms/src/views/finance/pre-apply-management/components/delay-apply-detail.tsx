import { getDelayDetail } from "@/api/finance/forecast/delay-apply"
import DrawerView from "@/components/drawer-view"
import FormRender, { FormInstance, WidgetProps } from "@/components/form-render"
import dayjs from "@shared/deps/dayjs"
import { useEffect, useRef, useState } from "@shared/deps/react"
import { optionView } from "@shared/src/views/consult-hvac/config"
import { dict } from "@shared/src/views/pre-apply/config"
import ContractFileRender from '@shared/src/views/pre-apply/components/contract-file-render'
import modules from '../../../consult/consult-hvac/index.module.scss'
type Props = {
    id: number;
    onClose: () => void;
    open: boolean
}
export default (({ id, onClose, open }: Props) => {
    const formRef = useRef<FormInstance>(null)
    useEffect(() => {
        getDelayDetail(id).then(res => {
            formRef.current?.setValues({
                ...res.data,
                extensionDate: res.data.extensionDate? dayjs(res.data.extensionDate).format('YYYY-MM-DD'): '--',
                endTimeBeforeExtension: res.data.endTimeBeforeExtension? dayjs(res.data.endTimeBeforeExtension).format('YYYY-MM-DD HH:mm:ss'): '--',
                applicationTime: res.data.applicationTime? dayjs(res.data.applicationTime).format('YYYY-MM-DD HH:mm:ss'): '--'
            })
            formRef.current?.setSchemaByPath('contractFileVO', {
                props: {
                    supplementaryContractOption: res.data.supplementaryContractOption,
                    contractName: res.data.contractName,
                    contractId: res.data.contractId,
                    contractOption: res.data.contractOption
                }
            })
        })
    }, [id])

    const delayApplySchema = {
        type: 'object',
        column: 3,
        labelWidth: 140,
        displayType: 'row',
        properties: {
            opptyProjectId: {
                type: 'string',
                widget: 'titleBar',
                readOnlyWidget: 'titleBar',
                span: 24,
                props: {
                    label: '基本信息'
                }
            },
            applicantName: {
                type: 'string',
                title: '申请人',
                widget: 'html',
            },
            applicationTime: {
                title: '申请时间',
                widget: 'html',

            },
            opptyProject: {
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
                widget: 'optionView',
                props: {
                    options: dict?.finance_forecast_quotation_extension_application_extension_mode
                },
            },
            extensionDays: {
                title: '延期时间(天)',
                hidden: `{{formData.extensionMode != 1}}`,
                widget: 'html',
            },
            extensionDate: {
                title: '延期日期',
                hidden: `{{formData.extensionMode != 2}}`,
                widget: 'html',
            },
            endTimeBeforeExtension: {
                title: '延期前有效期',
                widget: 'html',
            },
            applicationReason: {
                title: '申请原因',
                widget: 'html',
                span: 24,
            },
            contractFileVO: {
                type: 'string',
                title: '补充合同',
                hidden: `{{formData.sceneType == 2}}`,
                span: 24,
                widget: 'ContractFileRender',
            },
        }
    }

    return (
        <DrawerView width={1200} open={open} title='延期申请单' onClose={onClose} >
            <div className={modules['consult-hvac']}>
            <FormRender
                    ref={formRef}
                    schema={delayApplySchema}
                    widgets={{optionView,ContractFileRender}}
                />
                </div>
        </DrawerView>
    )
})