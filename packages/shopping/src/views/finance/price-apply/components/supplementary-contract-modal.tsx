import { useMemoizedFn, useSetState } from "ahooks"
import { Button, message, Modal, Space } from "antd"
import { useEffect, useRef, useState } from "react"
import FormRender, { Schema, FormInstance } from '@/components/form-render'
import { DataType, modalDataType } from "./interface"
import { SiteInput } from '../add/const'
import { getContractInfoByProjectId, supplementContract } from "@/api/finance/price-apply"
import OperateModal from './operate-modal'
import { ModalTypeEnum } from "./const"
import { isImage } from "@/utils/common"
import modules from '../add/index.module.scss'

interface props {
    type: string,
    supplementaryContract: {
        open: boolean,
        id: number,
        record: DataType | {}
    }
    setSupplementaryContract: (data: any) => void
    onClose?: () => void
}
export default function SupplementaryContract(props: props) {
    const { type, supplementaryContract, setSupplementaryContract,onClose: onCloseProps} = props ?? {}
    const { open, id, record } = supplementaryContract ?? {}
    const formRef = useRef<FormInstance>(null)

    const [loading, setLoading] = useState(false)

    const [contractOptionList, setContractOptionList] = useState<{ label: string, value: number }[]>([])

    const [modalData, setModalData] = useSetState<modalDataType>({
        visible: false,
        operateType: '',
        id: 0,
        failData: { title: '', msg: '', warningMsg: '' }
    })

    const onClose = () => {
        setSupplementaryContract({ open: false, id: 0 })
        setLoading(false)
    }

    const submit = useMemoizedFn(async () => {
        formRef.current?.validateFields().then((values) => {
            const params = {
                id: (record as DataType)?.id,
                contractOption: values.contractOption,
                ...(values.contractOption === 1 ? { contractId: values.contractId } : {}),
                ...(values.contractOption === 2 ? {
                    contractFile: {
                        name: values.contractFile?.fileName ?? '',
                        ossUrl: values.contractFile?.ossUrl ?? '',
                        type: values.contractFile?.name ? (isImage(values.contractFile.name ?? '') ? 1 : 2) : 1
                    }
                } : {})
            }
            supplementContract(params).then((res) => {
                message.success('操作成功')
                onCloseProps?.()
                onClose()
            }).catch((err) => {
                setLoading(false)
                if (err.response?.data?.popupType == 2 || err?.popupType == 2) {
                    setModalData({
                        visible: true,
                        operateType: ModalTypeEnum.CURRENT,
                        failData: {
                            title: '操作失败',
                            descriptionTitle: '补充合同',
                            msg: err.msg || err.response?.data.msg || '',
                            warningMsg: '操作失败，请检查！',
                            okButtonProps: { show: true, value: '确定' }
                        },
                        loading: false
                    })
                }
            })
        }).catch((error) => {
            setLoading(false)
        })
    })

    const Footer = useMemoizedFn(() => (
        <div
            style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'end',
                alignItems: 'center'
            }}
        >
            <Space size={16}>
                <Button type="primary" ghost onClick={() => onClose()}>
                    取消
                </Button>
                <Button
                    type="primary"
                    loading={loading}
                    onClick={() => {
                        setLoading(true)
                        submit()
                    }}
                >
                    提交
                </Button>
            </Space>
        </div>
    ))

    const formList: Schema = {
        type: 'object',
        column: 1,
        labelWidth: 120,
        displayType: 'row',
        properties: {
            priceCode: {
                type: 'string',
                title: '价格编号',
                className: 'tit_class_9D',
                widget: 'text',
            },
            projectCode: {
                type: 'string',
                title: '项目编号',
                className: 'tit_class_9D',
                widget: 'text',
            },
            projectName: {
                type: 'string',
                title: '项目名称',
                widget: 'SiteInput',
                className: 'tit_class_9D',
                readOnlyWidget: 'SiteInput'
            },
            contractOption: {
                type: 'string',
                title: '补充合同',
                widget: 'radio',
                rules: [
                    {
                        required: true,
                        message: '请选择补充合同'
                    }
                ],
                props: {
                    options: [{ label: '关联合同', value: 1 }, { label: '手动上传', value: 2 }]
                }
            },
            contractId: {
                type: 'string',
                title: '关联合同',
                widget: 'select',
                hidden: '{{formData.contractOption !== 1}}',
                rules: [
                    {
                        required: true,
                        message: '请选择合同'
                    }
                ],
                span: 20,
                props: {
                    options: contractOptionList ?? [],
                    placeholder: '请选择关联合同',
                    fieldNames: {
                        label: 'contractName',
                        value: 'id'
                    }
                }
            },
            contractFile: {
                title: '上传合同',
                widget: 'fileSelect',
                rules: [
                    {
                        required: true,
                        message: '请上传合同文件'
                    }
                ],
                hidden: '{{formData.contractOption !== 2}}',
                span: 20,
                props: {
                    maxNum: 1,
                    assistant: true,
                }
            },
        }
    }

    const getContractInfo = useMemoizedFn(async (projectId: number) => {
        // 项目合同选项
        await getContractInfoByProjectId(projectId).then(res => {
            setContractOptionList(res?.data ?? [])
        })
    })

    useEffect(() => {
        setLoading(false)
        if (open) {
            if ((record as DataType)?.projectId) {
                getContractInfo((record as DataType)?.projectId ?? 0)
            }
            formRef.current?.setValues({
                priceCode: (record as DataType)?.priceCode ?? '',
                projectCode: (record as DataType)?.projectCode ?? '',
                projectName: (record as DataType)?.projectName ?? '',
                contractOption: 2,
                contractId: undefined,
                contractFile: undefined,
            })

        } else {
            formRef.current?.resetFields()
        }

    }, [open, record])
    return <>
        <div>

            <Modal
                title={<span style={{ fontSize: 16, fontWeight: 600 }}>补充合同</span>}
                open={open}
                width={500}
                onCancel={() => onClose()}
                footer={<Footer />}>
                <div>
                    <FormRender
                        style={{ width: '100%' }}
                        className={modules['content']}
                        ref={formRef}
                        colon={false}
                        schema={formList}
                        widgets={{
                            SiteInput,
                        }}
                    />
                </div>
            </Modal>
            <OperateModal
                {...modalData}
                submit={() => setModalData({ visible: false, operateType: '', num: undefined })}
                onClose={() => setModalData({ visible: false, operateType: '', num: undefined })}
            />
        </div>

    </>
}