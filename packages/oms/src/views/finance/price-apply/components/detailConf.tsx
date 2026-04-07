import InlineUpload from '@/components/form-render/components/inline-upload'
import TitleBar from '@/components/title-bar'
import { downloadFileFromStream, showStringByLength } from '@/utils/common'
import { Descriptions, Input, message, Radio, Select, TreeSelect } from '@shared/deps/antd'
import { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { financeFileDownLoad, getDeptOrgTree } from "@/api/finance/price-apply";
import modules from './const.module.scss'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { detailConfigType, todoTaskType } from './interface'
import type { CheckboxOptionType } from '@shared/deps/antd'
import { isBoolean, isNumber } from '@shared/deps/lodash'
import { downloadLargeFile } from '@shared/src/views/price-apply/config'

interface props {
    detailState: { [key: string]: any }
    dict: any
    todoTask?: todoTaskType
    valInput?: object
    setValInput?: Function
}
interface Option {
    name: string | number
    id: number
    children?: Option[]
}

export default (props: props) => {
    const { detailState, dict, todoTask, valInput, setValInput } = props
    const { state } = useLocation()
    const [fileDownStatus, setFileDownStatus] = useState(true)
    const downloadLargeFilefn = useMemoizedFn((val: { ossUrl: string, name: string }) => {
        if (fileDownStatus) {
            setFileDownStatus(false)
            downloadLargeFile({ fileUrl: val.ossUrl, fileName: val.name }).finally(() => {
                setFileDownStatus(true)
            })
        } else {
            message.warning('文件下载中，请稍后')
        }


    })
    const [changeInput, setChangeInput] = useSetState<{ [key: string]: { val: string | undefined | number, status: '' | 'error' } }>({
        validityDuration: {
            val: undefined,
            status: ''
        },
        correspondingBusinessDept: {
            val: undefined,
            status: ''
        },
        contractOption: {
            val: undefined,
            status: '',
        },
        isCompanySpecialApproval: {
            val: undefined,
            status: '',
        },
    })
    const [treeSleectlist, setTreeSleectlist] = useState<Option[]>([])

    const getFileCustomName = useMemoizedFn((val?: string) => {
        const name = val ?? ''
        const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
        const customName = newName[0].length > 12 ? `...${newName[0].slice(newName[0].length - 12)}${newName[1]}` : name ?? ''
        return val ? customName : ''
    })

    const getInlineUpload = useMemoizedFn((val: any) => {
        return <div style={{ width: '100%' }}>
            <InlineUpload
                maxNum={1}
                singleMaxSize={10}
                singleDocumentMaxSize={100}
                allMaxSize={100}
                style={{ display: 'flex' }}
                value={val ? [
                    {
                        name: val?.name ?? '',
                        customName: getFileCustomName(val?.name),
                        size: 0,
                        id: val?.id,
                        src: ''
                    }
                ] : []}
                downloadFileFromID={(id: number) => {
                    downloadLargeFilefn(val)
                    // financeFileDownLoad(id).then(({ data }) => {
                    //     downloadFileFromStream(data, val?.name ?? '')
                    // })
                }}
                disabled={true} />
        </div>
    })

    const detailConfig: detailConfigType[] = [
        {
            title: '基本信息',
            list: [
                {
                    label: '创建人',
                    key: 'createdByName',
                    render: (record: { [key: string]: string }) => showStringByLength(record.createdByName, 5)
                },
                {
                    label: '申请方',
                    key: 'applicantName',
                    render: (record: { [key: string]: string }) => showStringByLength(record.applicantName, 12)
                },
                {
                    label: '受理方',
                    key: 'receiverCompanyName',
                    render: (record: { [key: string]: string }) => showStringByLength(record.receiverCompanyName, 12)
                },
                {
                    label: '创建时间',
                    key: 'createdTime',
                    hidden: ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type),
                    render: (record: { [key: string]: string }) => <>{record.createdTime ? dayjs(record.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>

                },
                {
                    label: '申请时间',
                    key: 'applicationTime',
                    render: (record: { [key: string]: string }) => <>{record.applicationTime ? dayjs(record.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
                },
                {
                    label: '产品线',
                    key: 'productLineValue',
                    render: (record: { [key: string]: string }) => (dict.commodity_product_line_value && record.productLineValue) ? dict.commodity_product_line_value[record.productLineValue] : ''
                },
                {
                    label: '所属人',
                    key: 'ownerName',
                    render: (record: { [key: string]: string }) => showStringByLength(record.ownerName, 5)
                },
                {
                    label: '所属组织',
                    key: 'ownerOrgName',
                    hidden: ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type),
                    render: (record: { [key: string]: string }) => showStringByLength(record.ownerOrgName, 12)
                },
            ]
        },
        {
            title: '申请信息',
            list: [
                {
                    label: <><span className={modules.span}></span>价格有效期(天)</>,
                    span: (state?.type === 'approve' && detailState.nature === 1 && todoTask?.visibleFieldTags?.includes('isCompanySpecialApproval')) ? 1 : 3,
                    key: 'periodOfValidity',
                    hidden: ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type) ? false : state?.type !== 'approve' ? true : !todoTask?.visibleFieldTags?.includes('validityDuration'),
                    getTitColor: (todoTask?.editableFieldTags?.includes('validityDuration') && todoTask?.taskId) || ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type),
                    noColon: (todoTask?.editableFieldTags?.includes('validityDuration') && todoTask?.taskId) || ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type),
                    render: () => <div style={{ maxWidth: '220px', width: '100%' }}>
                        {
                            (todoTask?.editableFieldTags?.includes('validityDuration') && todoTask?.taskId) || ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type) ? <>
                                <Input
                                    placeholder='请输入有效期'
                                    value={changeInput.validityDuration.val}
                                    status={changeInput.validityDuration.status}
                                    maxLength={4}
                                    style={{ width: '100%' }}
                                    onInput={(e: ChangeEvent<HTMLInputElement>) => {
                                        e.target.value = e.target.value.replace(/[^\d]/g, '')
                                        return e
                                    }}
                                    onChange={(val) => {
                                        if (val.target.value && /^([0-9]*)$/g.test(val.target.value)) {
                                            const vals = Number(val.target.value) <= 1 ? '1' : Number(val.target.value) >= 365 ? '365' : val.target.value
                                            setValInput && setValInput({ ...valInput, validityDuration: vals })
                                            setChangeInput({ ...changeInput, validityDuration: { val: vals, status: '' } })
                                        } else if (val.target.value?.length === 0) {
                                            setValInput && setValInput({ ...valInput, validityDuration: '' })
                                            setChangeInput({ ...changeInput, validityDuration: { val: '', status: 'error' } })
                                        }
                                    }}></Input>
                                {changeInput.validityDuration.status == 'error' &&
                                    <div style={{ position: 'absolute', color: '#ff4d4f' }} className='ant-form-item-explain-error'>请输入有效期</div>
                                }
                            </> : detailState.validityDuration ?? '--'
                        }
                    </div>
                },
                {
                    label: <><span className={modules.span}></span>公司特批</>,
                    span: (todoTask?.visibleFieldTags?.includes('validityDuration') && todoTask?.taskId) ? 2 : 3,
                    key: 'isCompanySpecialApproval',
                    hidden: !(state?.type === 'approve' && detailState.nature === 1 && todoTask?.visibleFieldTags?.includes('isCompanySpecialApproval')),
                    getTitColor: (todoTask?.editableFieldTags?.includes('isCompanySpecialApproval') && todoTask?.taskId),
                    noColon: (todoTask?.editableFieldTags?.includes('isCompanySpecialApproval') && todoTask?.taskId),
                    render: () => <div style={{ maxWidth: '220px', width: '100%'  }}>
                        {
                            (todoTask?.editableFieldTags?.includes('isCompanySpecialApproval') && todoTask?.taskId) ? <>
                                <Select
                                    placeholder='请选择是否公司特批'
                                    value={changeInput.isCompanySpecialApproval.val}
                                    status={changeInput.isCompanySpecialApproval.status}
                                    options={[{ value: 1, label: '是' }, { value: 0, label: '否' }]}
                                    style={{ width: '100%' }}
                                    onChange={(val) => {
                                        setValInput && setValInput({ ...valInput, isCompanySpecialApproval: val })
                                        setChangeInput({ ...changeInput, isCompanySpecialApproval: { val: val, status: '' } })
                                    }}></Select>
                                {changeInput.isCompanySpecialApproval.status == 'error' &&
                                    <div style={{ position: 'absolute', color: '#ff4d4f' }} className='ant-form-item-explain-error'>请选择是否公司特批</div>
                                }
                            </> : isNumber(detailState.isCompanySpecialApproval) ? detailState.isCompanySpecialApproval ? '是' : '否' : '--'
                        }
                    </div>
                },
                {
                    label: '价格编号',
                    key: 'priceCode',
                    hidden: !['approve', 'estimatedPrice', 'editEstimatedPrice', 'ASapprove'].includes(state?.type),
                },
                {
                    label: '预计提货时间',
                    // span: 2,
                    key: 'estimateDeliveryTime',
                    hidden: !['approve', 'estimatedPrice', 'editEstimatedPrice', 'ASapprove'].includes(state?.type),
                    render: (record: { [key: string]: string }) => record.estimateDeliveryTime ? dayjs(record.estimateDeliveryTime).format('YYYY-MM-DD') : '--'
                },
                {
                    label: <><span className={modules.span}></span>业务科室</>,
                    key: 'correspondingBusinessDeptName',
                    hidden: !['approve', 'estimatedPrice', 'editEstimatedPrice'].includes(state?.type),
                    getTitColor: todoTask?.editableFieldTags?.includes('correspondingBusinessDept') && todoTask?.taskId && detailState?.nature === 1,
                    noColon: todoTask?.editableFieldTags?.includes('correspondingBusinessDept') && todoTask?.taskId && detailState?.nature === 1,
                    render: (record: { [key: string]: string }) => <div style={{ maxWidth: '220px', width: '100%'  }}>
                        {
                            todoTask?.editableFieldTags?.includes('correspondingBusinessDept') && todoTask?.taskId && detailState?.nature === 1 ? <>
                                <TreeSelect
                                    allowClear={true}
                                    showSearch={true}
                                    treeData={treeSleectlist}
                                    style={{ width: '100%' }}
                                    popupMatchSelectWidth={false}
                                    value={changeInput.correspondingBusinessDept.val}
                                    status={changeInput.correspondingBusinessDept.status}
                                    disabled={[2, 5].includes(detailState?.sceneType)}
                                    placeholder='请选择业务科室'
                                    placement='bottomRight'
                                    treeNodeFilterProp='name'
                                    fieldNames={{
                                        label: 'name',
                                        value: 'id',
                                        children: 'children'
                                    }}
                                    onChange={(value) => {
                                        setChangeInput({ ...changeInput, correspondingBusinessDept: { val: value, status: !value ? 'error' : '' } })
                                        setValInput && setValInput({ ...valInput, correspondingBusinessDept: value })
                                    }}
                                >
                                </TreeSelect>
                                {changeInput.correspondingBusinessDept.status == 'error' &&
                                    <div style={{ position: 'absolute', color: '#ff4d4f' }} className='ant-form-item-explain-error'>请选择业务科室</div>
                                }
                            </> : detailState.correspondingBusinessDeptName ?? '--'
                        }
                    </div >
                },
                {
                    label: '场景类型',
                    key: 'sceneType',
                    // span: detailState?.status === 23 ? 1 : 3,
                    render: (record: { [key: string]: string }) => (dict.finance_price_application_scene_type && record.sceneType) ? dict.finance_price_application_scene_type[record.sceneType] : ''
                },
                {
                    label: '申请特批',
                    key: 'specialApproval',
                    // hidden: detailState?.status !== 23,
                    span: detailState?.status === 23 || detailState.specialApproval ? 1 : 2,
                    render: (record: { [key: string]: string }) => isBoolean(record?.specialApproval) ? record.specialApproval ? '是' : '否' : ''
                },
                {
                    label: '特批说明',
                    key: 'fileVO',
                    hidden: !detailState.specialApproval,
                    render: (record: any) => {
                        return <div style={{ width: '100%' }}>
                            <InlineUpload
                                maxNum={1}
                                singleMaxSize={10}
                                singleDocumentMaxSize={100}
                                allMaxSize={100}
                                value={[{
                                    name: record.fileVO?.name ?? '',
                                    customName: getFileCustomName(record.fileVO?.name),
                                    size: 0,
                                    id: record.fileVO?.id,
                                    src: ''
                                }]}
                                downloadFileFromID={(id: number) => {
                                    downloadLargeFilefn(record.fileVO)

                                    // financeFileDownLoad(id).then(({ data }) => {
                                    //     downloadFileFromStream(data, record.fileVO?.name ?? '')
                                    // })
                                }}
                                disabled={true} />
                        </div>
                    }
                },
                {
                    label: '预计提货时间',
                    key: 'estimateDeliveryTime',
                    hidden: !['lookEstimatedPrice', 'officialPrice', 'look'].includes(state?.type ?? ''),
                    render: (record: { [key: string]: string }) => record.estimateDeliveryTime ? dayjs(record.estimateDeliveryTime).format('YYYY-MM-DD') : '--'
                },
                {
                    label: '业务科室',
                    span: detailState.sceneType == 4 && (detailState.consignorChannelOutletsId != detailState.receiverCompanyId || (detailState.executiveSubject != detailState.consignorChannelOutletsId && detailState.executiveSubjectSource != 3)) ? 1 : 2,
                    key: 'correspondingBusinessDeptName',
                    hidden: !['lookEstimatedPrice', 'officialPrice', 'look'].includes(state?.type ?? ''),
                    render: (record: { [key: string]: string }) => record.correspondingBusinessDeptName ?? '--'
                },
                {
                    label: '提货方',
                    key: 'consignorChannelOutletsName',
                    span: 2,
                    hidden: !['lookEstimatedPrice', 'officialPrice', 'look'].includes(state?.type ?? '') ? true :
                        (detailState.sceneType == 4 && detailState.consignorChannelOutletsId != detailState.receiverCompanyId) ? false : true,
                    render: (record: { [key: string]: string }) => record.consignorChannelOutletsName ?? '--'
                },
                {
                    label: '执行方',
                    key: 'executiveSubjectName',
                    span: 2,
                    hidden: !['lookEstimatedPrice', 'officialPrice', 'look'].includes(state?.type ?? '') ? true :
                        (detailState.sceneType == 4 && detailState.executiveSubject != detailState.consignorChannelOutletsId && detailState.executiveSubjectSource != 3) ? false : true,
                    render: (record: { [key: string]: string }) => record.executiveSubjectName ?? '--'
                },
                {
                    label: '关联项目',
                    key: 'projectName',
                    span: !todoTask?.visibleFieldTags?.includes('contractOption') ? 3 : 1,
                    hidden: !detailState.projectId,
                    render: (record: { [key: string]: string }) => showStringByLength(record.projectName ?? '', 12)
                },
                {
                    label: <><span className={modules.span}></span>合同信息</>,
                    key: 'contractOption',
                    hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || state?.type !== 'approve' || ![2, 5].includes(detailState?.sceneType),
                    getTitColor: !todoTask?.editableFieldTags?.includes('contractOption') || detailState?.nature === 2 ? false : detailState.contractOption !== 1,
                    noColon: !todoTask?.editableFieldTags?.includes('contractOption') || detailState?.nature === 2 ? false : detailState.contractOption !== 1,
                    render: (record: { [key: string]: string }) => {
                        let disabled = !todoTask?.editableFieldTags?.includes('contractOption') ? true : detailState.contractOption == 1
                        let options = dict?.map?.finance_price_application_contract_option?.map((i: CheckboxOptionType) => { return { ...i, disabled: i.label === '关联合同' } })
                        return detailState?.nature === 1 ?
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', width: '300px' }}>
                                    <Radio.Group
                                        // className={modules.RadioGroup} 
                                        onChange={(vals) => {
                                            setChangeInput({ ...changeInput, contractOption: { val: vals.target.value, status: '' } })
                                            setValInput && setValInput({ ...valInput, contractOption: Number(vals.target.value) })
                                        }}
                                        disabled={disabled}
                                        value={changeInput?.contractOption.val}
                                        options={options}>
                                    </Radio.Group>
                                </div>
                            </div> :
                            (dict.finance_price_application_contract_option && record.contractOption) ? dict.finance_price_application_contract_option[record.contractOption] : ''
                    }
                },
                {
                    label: '关联合同',
                    key: 'contractOption',
                    hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || changeInput.contractOption.val != 1 || state?.type !== 'approve',
                    render: (record: { [key: string]: string }) => record.contractName ?? ''
                },
                {
                    label: '合同文件',
                    key: 'contractFile',
                    hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || changeInput.contractOption.val != 2 || state?.type !== 'approve',
                    render: (record: { contractFile: { id: number }, explainFile: {} }) => {
                        let list = {}
                        if ([2, 5].includes(detailState?.sceneType) && todoTask?.editableFieldTags?.includes('contractOption') && detailState.contractOption !== 1) {
                            list = record.contractFile?.id ? record.contractFile : record.explainFile
                        } else {
                            list = record.contractFile
                        }
                        return getInlineUpload(list)
                    }
                },
                {
                    label: '无合同说明',
                    key: 'explainFile',
                    hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || changeInput.contractOption.val != 3 || state?.type !== 'approve',
                    render: (record: { contractFile: {}, explainFile: { id: number } }) => {
                        let list = {}
                        if ([2, 5].includes(detailState?.sceneType) && todoTask?.editableFieldTags?.includes('contractOption') && detailState.contractOption !== 1) {
                            list = record.explainFile?.id ? record.explainFile : record.contractFile
                        } else {
                            list = record.explainFile
                        }
                        return getInlineUpload(list)
                    }
                },
                {
                    label: '收货地址',
                    key: 'shippingAddressPathName',
                    span: 3,
                    hidden: detailState.sceneType !== 5,
                },
                {
                    label: '申请原因',
                    key: 'applicationReason',
                    span: 3,
                },
                {
                    label: '附件',
                    key: 'fileVO',
                    span: 3,
                    render: (record: any) => {
                        const fileList: any = []
                        const fileNameList: Record<number, string> = {}
                        record.attachmentFileVOList?.map((i: any) => {
                            fileList.push({
                                name: i?.name ?? '',
                                customName: getFileCustomName(i?.name),
                                size: 0,
                                id: i?.id,
                                src: ''
                            })
                            fileNameList[i?.id] = i.name
                        })
                        return <div className='fileVO' style={{ width: '100%' }}>
                            <InlineUpload
                                accept={'.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg'}
                                maxNum={10}
                                singleMaxSize={10}
                                singleDocumentMaxSize={100}
                                allMaxSize={100}
                                isTiled
                                value={fileList}
                                downloadFileFromID={(id: number) => {
                                    financeFileDownLoad(id).then(({ data }) => {
                                        downloadFileFromStream(data, fileNameList[id])
                                    })
                                    // const file = record?.attachmentFileVOList.find((i: any) => i?.id === id)
                                    // downloadLargeFilefn(file)

                                }}
                                disabled={true}
                            />
                        </div>
                    }
                },
            ]
        },
        {
            title: '',
            list: [
                {
                    label: '价格编号',
                    key: 'priceCode',
                },
                {
                    label: '预计提货时间',
                    key: 'estimateDeliveryTime',
                    render: (record: { [key: string]: string }) => record.estimateDeliveryTime ? dayjs(record.estimateDeliveryTime).format('YYYY-MM-DD') : '--'
                },

                {
                    label: '业务科室',
                    key: 'correspondingBusinessDeptName',
                    render: (record: { [key: string]: string }) => record.correspondingBusinessDeptName ?? '--'
                },
                {
                    label: '场景类型',
                    key: 'sceneType',
                    render: (record: { [key: string]: string }) => (dict.finance_price_application_scene_type && record.sceneType) ? dict.finance_price_application_scene_type[record.sceneType] : ''
                },
                {
                    label: '申请特批',
                    key: 'specialApproval',
                    span: detailState.specialApproval ? 1 : 2,
                    // hidden: detailState?.status !== 23,
                    render: (record: { [key: string]: string }) => isBoolean(record?.specialApproval) ? record.specialApproval ? '是' : '否' : ''
                },
                {
                    label: '特批说明',
                    key: 'fileVO',
                    hidden: !detailState.specialApproval,
                    render: (record: any) => {
                        return <div style={{ width: '100%' }}>
                            <InlineUpload
                                maxNum={1}
                                singleMaxSize={10}
                                singleDocumentMaxSize={100}
                                allMaxSize={100}
                                value={[{
                                    name: record.fileVO?.name ?? '',
                                    customName: getFileCustomName(record.fileVO?.name),
                                    size: 0,
                                    id: record.fileVO?.id,
                                    src: ''
                                }]}
                                downloadFileFromID={(id: number) => {
                                    // financeFileDownLoad(id).then(({ data }) => {
                                    //     downloadFileFromStream(data, record.fileVO?.name ?? '')
                                    // })
                                    downloadLargeFilefn(record.fileVO)

                                }}
                                disabled={true} />
                        </div>
                    }
                },
                {
                    label: '关联项目',
                    key: 'projectName',
                    hidden: !detailState.projectId,
                    render: (record: { [key: string]: string }) => showStringByLength(record.projectName ?? '', 12)
                },
                {
                    label: '合同信息',
                    key: 'contractOption',
                    hidden: ![2, 5].includes(detailState?.sceneType),
                    render: (record: { [key: string]: string }) => (dict.finance_price_application_contract_option && record.contractOption) ? dict.finance_price_application_contract_option[record.contractOption] : ''
                },
                {
                    label: '关联合同',
                    key: 'contractOption',
                    hidden: changeInput.contractOption.val != 1 || state?.type !== 'ASapprove',
                    render: (record: { [key: string]: string }) => record.contractName ?? ''
                },
                {
                    label: '合同文件',
                    key: 'contractFile',
                    hidden: changeInput.contractOption.val != 2 || state?.type !== 'ASapprove',
                    render: (record: { contractFile: { id: number }, explainFile: {} }) => getInlineUpload(record.contractFile)
                },
                {
                    label: '无合同说明',
                    key: 'explainFile',
                    hidden: changeInput.contractOption.val != 3 || state?.type !== 'ASapprove',
                    render: (record: { contractFile: {}, explainFile: { id: number } }) => getInlineUpload(record.explainFile)
                },
                {
                    label: '收货地址',
                    key: 'shippingAddressPathName',
                    span: 3,
                    hidden: detailState.sceneType !== 5,
                },
                {
                    label: '申请原因',
                    key: 'applicationReason',
                    span: 3,
                },
                {
                    label: '附件',
                    key: 'fileVO',
                    span: 3,
                    render: (record: any) => {
                        const fileList: any = []
                        const fileNameList: Record<number, string> = {}
                        record.attachmentFileVOList?.map((i: any) => {
                            fileList.push({
                                name: i?.name ?? '',
                                customName: getFileCustomName(i?.name),
                                size: 0,
                                id: i?.id,
                                src: ''
                            })
                            fileNameList[i?.id] = i.name
                        })
                        return <div style={{ width: '100%' }}>
                            <InlineUpload
                                accept={'.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg'}
                                maxNum={10}
                                // multiple={true}

                                singleMaxSize={10}
                                singleDocumentMaxSize={100}
                                allMaxSize={100}
                                value={fileList}
                                downloadFileFromID={(id: number) => {
                                    // financeFileDownLoad(id).then(({ data }) => {
                                    //     downloadFileFromStream(data, fileNameList[id])
                                    // })
                                    const file = record?.attachmentFileVOList.find((i: any) => i?.id === id)
                                    downloadLargeFilefn(file)
                                }}
                                disabled={true}
                            />
                        </div>
                    }
                },
            ]
        }
    ]

    const getDetailConfig = useMemoizedFn(() => {
        if (['approve'].includes(state?.type)) {
            return [detailConfig[1]]
        }
        if (['ASapprove'].includes(state?.type)) {
            return [detailConfig[2]]
        }
        return [detailConfig[0], detailConfig[1]]
    })

    const getOrgTreeOption = useMemoizedFn(async () => {
        getDeptOrgTree().then((res) => {
            setTreeSleectlist(res.data)
        })
    })

    const info = useMemoizedFn(() => {
        if (todoTask && detailState) {
            const { validityDuration, correspondingBusinessDeptId, contractOption, sceneType, correspondingBusinessDeptName } = detailState
            const deptBusinessDeptVal = ![2, 5].includes(detailState?.sceneType) ? correspondingBusinessDeptId ?? undefined : correspondingBusinessDeptId ?? '--'
            setChangeInput({
                validityDuration: { val: validityDuration ?? '', status: '' },
                correspondingBusinessDept: { val: deptBusinessDeptVal, status: '', },
                contractOption: { val: contractOption?.toString() ?? undefined, status: '' },
                isCompanySpecialApproval: { val: detailState?.isCompanySpecialApproval ?? undefined, status: '' }
            })
            if ([2, 5].includes(sceneType)) {
                let data: Option[] = []
                data = [{ name: correspondingBusinessDeptName ?? '', id: correspondingBusinessDeptId ?? 0, children: [] }]
                setTreeSleectlist(data)
            }
        } else if (['estimatedPrice', 'editEstimatedPrice'].includes(state?.type) && detailState?.status === 23) {
            setChangeInput({
                validityDuration: { val: detailState?.validityDuration ?? '', status: '' },
            })
        } else {
            setChangeInput({
                contractOption: { val: detailState.contractOption?.toString() ?? undefined, status: '' },
            })
        }
        setValInput?.({
            correspondingBusinessDept: detailState?.correspondingBusinessDeptId,
            validityDuration: detailState?.validityDuration ?? '',
            contractOption: detailState?.contractOption ?? '',
            isCompanySpecialApproval: detailState?.isCompanySpecialApproval ?? undefined
        })
    })

    useEffect(() => {
        info()
    }, [todoTask, detailState])

    useEffect(() => {
        getOrgTreeOption()
    }, [])
    return (
        <>
            {
                getDetailConfig().map((i: detailConfigType, index: number) => {
                    if (index === 0 && ['estimatedPrice', 'editEstimatedPrice'].includes(state?.type)) {
                        [i.list[4], i.list[5], i.list[6]] = [i.list[6], i.list[4], i.list[5]]
                    }
                    const detailTitle = <div key={index} style={{ marginTop: index > 0 && !['approve', 'ASapprove'].includes(state?.type) ? '64px' : '' }}>
                        {
                            i.title
                                ? <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>{i.title}</span>} />
                                : null
                        }
                        <Descriptions column={3} colon={false}>
                            {i.list.map((e, eIndex: number) => {
                                return !e.hidden ? <Descriptions.Item
                                    key={eIndex}
                                    className={!e.noColon ? modules?.['priceApply_DescriptionsItem_after'] : ''}
                                    styles={{
                                        label: {
                                            justifyContent: 'right',
                                            width: 160,
                                            alignItems: 'center',
                                            color: e.getTitColor ? '#333333' : '#9D9D9D',
                                            fontWeight: e.getTitColor ? '' : '600'
                                        }
                                    }}
                                    span={e.span ? e.span : 1}
                                    label={<>{e.label}</>}
                                >
                                    <span style={{ alignItems: 'center', width: '100%', display: 'inline-flex' }}>{e.render ? e.render(detailState) : detailState[e.key] || '/'}</span>
                                </Descriptions.Item> : null
                            })}
                        </Descriptions>
                    </div>
                    return detailTitle
                })
            }
        </>
    )
}