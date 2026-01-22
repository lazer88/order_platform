// import InlineUpload from '@/components/form-render/components/inline-upload'
// import TitleBar from '@/components/title-bar'
// import { downloadFileFromStream, showStringByLength } from '@/utils/common'
// import { Descriptions, Input, message, Radio, Select, TreeSelect } from '@shared/deps/antd'
// import { ChangeEvent, useEffect, useState } from '@shared/deps/react'
// import { useLocation } from 'react-router-dom'
// import dayjs from '@shared/deps/dayjs'
// import { financeFileDownLoad, getDeptOrgTree } from "@/api/finance/price-apply";
import modules from '../const.module.scss'
// import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
// import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
// import { CheckboxOptionType } from '@shared/deps/antd'
// import { visibleFieldTags } from './const'
// import { isBoolean, isNumber } from '@shared/deps/lodash'
// import { downloadLargeFile } from '@shared/src/views/price-apply/config'

import TitleBar from "@/components/title-bar"
import dayjs from "dayjs"

import { CheckboxOptionType, Descriptions, InputNumber, message, Radio, Select, TreeSelect } from "antd"
import { ApprovalInfoProps, ChangeInputType } from "../interface"
import { useMemoizedFn, useSetState } from 'ahooks'
import { useCallback, useState } from 'react'
import { downloadFileFromStream, showStringByLength } from '@/utils/common'
import { dict } from '../config'
import { isBoolean, isNumber } from '@shared/deps/lodash'
import InlineUpload from '@/components/form-render/components/inline-upload'
import { downloadLargeFile } from '@shared/src/views/price-apply/config'
import { financeFileDownLoad } from '@/api/finance/price-apply'

export default (props: ApprovalInfoProps) => {
    const { detailState, todoTask, valInput, setValInput } = props

    const [changeInput, setChangeInput] = useSetState<{ [key: string]: { val: string | undefined | number, status: '' | 'error' } }>({
        validityDuration: {
            val: undefined,
            status: ''
        },
        correspondingBusinessDept: {
            val: undefined,
            status: '',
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

    const getFileCustomName = useMemoizedFn((val?: string) => {
        const name = val ?? ''
        const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
        const customName = newName[0].length > 12 ? `...${newName[0].slice(newName[0].length - 12)}${newName[1]}` : name ?? ''
        return val ? customName : ''
    })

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
                    // financeFileDownLoad(id).then(({ data }) => {
                    //     downloadFileFromStream(data, val?.name ?? '')
                    // })
                    downloadLargeFilefn(val)
                }}
                disable={true} />
        </div>
    })

    const detailConf = useCallback(() => {
        return [
            {
                title: '基本信息',
                list: [
                    {
                        label: '创建人',
                        key: 'createdByName',
                        render: (record: { [key: string]: string }) => showStringByLength(record?.createdByName, 5)
                    },
                    {
                        label: '申请方',
                        key: 'applicantName',
                        render: (record: { [key: string]: string }) => showStringByLength(record?.applicantName, 12)
                    },
                    {
                        label: '受理方',
                        key: 'receiverCompanyName',
                        render: (record: { [key: string]: string }) => showStringByLength(record?.receiverCompanyName, 12)
                    },
                    {
                        label: '创建时间',
                        key: 'createdTime',
                        render: (record: { [key: string]: string }) => <>{record?.createdTime ? dayjs(record?.createdTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>

                    },
                    {
                        label: '申请时间',
                        key: 'applicationTime',
                        render: (record: { [key: string]: string }) => <>{record?.applicationTime ? dayjs(record?.applicationTime).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
                    },
                    {
                        label: '产品线',
                        key: 'productLineValue',
                        render: (record: { [key: string]: string }) => (dict.commodity_product_line_value && record?.productLineValue) ? dict.commodity_product_line_value[record?.productLineValue] : ''
                    },
                ]
            },
            {
                title: '申请信息',
                list: [
                    {
                        label: <><span className={modules.span}></span>价格有效期(天)</>,
                        span: todoTask?.visibleFieldTags?.includes('isCompanySpecialApproval') ? 1 : 3,
                        key: 'periodOfValidity',
                        hidden: !todoTask?.visibleFieldTags?.includes('validityDuration'),
                        getTitColor: todoTask?.editableFieldTags?.includes('validityDuration') && todoTask?.taskId,
                        noColon: todoTask?.editableFieldTags?.includes('validityDuration') && todoTask?.taskId,
                        render: () => <div>
                            {
                                (todoTask?.editableFieldTags?.includes('validityDuration') && todoTask?.taskId) ? <>
                                    <InputNumber
                                        placeholder='请输入有效期'
                                        value={changeInput.validityDuration.val}
                                        status={changeInput.validityDuration.status}
                                        precision={0}
                                        max={365}
                                        style={{ width: '100%' }}
                                        onChange={(val) => {
                                            const vals = val ? Number(val) : 0
                                            setValInput && setValInput({ ...valInput, validityDuration: vals })
                                            setChangeInput({ ...changeInput, validityDuration: { val: vals, status: '' } })
                                        }}></InputNumber>
                                    {changeInput.validityDuration.status == 'error' &&
                                        <div style={{ position: 'absolute', color: '#ff4d4f' }} className='ant-form-item-explain-error'>请输入有效期</div>
                                    }
                                </> : detailState?.validityDuration ?? '--'
                            }
                        </div>
                    },
                    {
                        label: <><span className={modules.span}></span>公司特批</>,
                        span: (todoTask?.visibleFieldTags?.includes('validityDuration') && todoTask?.taskId) ? 2 : 3,
                        key: 'isCompanySpecialApproval',
                        hidden: !todoTask?.visibleFieldTags?.includes('isCompanySpecialApproval'),
                        getTitColor: (todoTask?.editableFieldTags?.includes('isCompanySpecialApproval') && todoTask?.taskId),
                        noColon: (todoTask?.editableFieldTags?.includes('isCompanySpecialApproval') && todoTask?.taskId),
                        render: () => <div>
                            {
                                (todoTask?.editableFieldTags?.includes('isCompanySpecialApproval') && todoTask?.taskId) ? <>
                                    <Select
                                        placeholder='请选择是否公司特批'
                                        value={changeInput.isCompanySpecialApproval.val}
                                        status={changeInput.isCompanySpecialApproval.status}
                                        options={[{ value: 1, label: '是' }, { value: 0, label: '否' }]}
                                        style={{ width: '100%' }}
                                        onChange={(val) => {
                                            setValInput && setValInput({ ...valInput, isCompanySpecialApproval: val as number })
                                            setChangeInput({ ...changeInput, isCompanySpecialApproval: { val: val, status: '' } })
                                        }}></Select>
                                    {changeInput.isCompanySpecialApproval.status == 'error' &&
                                        <div style={{ position: 'absolute', color: '#ff4d4f' }} className='ant-form-item-explain-error'>请选择是否公司特批</div>
                                    }
                                </> : isNumber(detailState?.isCompanySpecialApproval) ? detailState?.isCompanySpecialApproval ? '是' : '否' : '--'
                            }
                        </div>
                    },
                    {
                        label: '价格编号',
                        key: 'priceCode',
                    },
                    {
                        label: '预计提货时间',
                        key: 'estimateDeliveryTime',
                        render: (record: { [key: string]: string }) => record?.estimateDeliveryTime ? dayjs(record?.estimateDeliveryTime).format('YYYY-MM-DD') : '--'
                    },
                    {
                        label: '业务科室',
                        key: 'correspondingBusinessDeptName',
                    },
                    {
                        label: '场景类型',
                        key: 'sceneType',
                        render: (record: { [key: string]: string }) => (dict.finance_price_application_scene_type && record?.sceneType) ? dict.finance_price_application_scene_type[record?.sceneType] : ''
                    },
                    {
                        label: '申请特批',
                        span: detailState?.specialApproval ? 1 : 2,
                        key: 'specialApproval',
                        render: (record: { [key: string]: string }) => isBoolean(record?.specialApproval) ? record?.specialApproval ? '是' : '否' : ''
                    },
                    {
                        label: '特批说明',
                        key: 'fileVO',
                        hidden: !detailState?.specialApproval,
                        render: (record: any) => {
                            return <div style={{ width: '100%' }}>
                                <InlineUpload
                                    maxNum={1}
                                    singleMaxSize={10}
                                    singleDocumentMaxSize={100}
                                    allMaxSize={100}
                                    value={[{
                                        name: record?.fileVO?.name ?? '',
                                        customName: getFileCustomName(record?.fileVO?.name),
                                        size: 0,
                                        id: record?.fileVO?.id,
                                        src: ''
                                    }]}
                                    downloadFileFromID={(id: number) => {
                                        // financeFileDownLoad(id).then(({ data }) => {
                                        //     downloadFileFromStream(data, record?.fileVO?.name ?? '')
                                        // })
                                        downloadLargeFilefn(record?.fileVO)
                                    }}
                                    disable={true} />
                            </div>
                        }
                    },
                    {
                        label: '关联项目',
                        key: 'projectName',
                        span: !todoTask?.visibleFieldTags?.includes('contractOption') || ![1, 3].includes(detailState?.sceneType) ? 3 : 1,
                        hidden: !detailState?.projectId,
                        render: (record: { [key: string]: string }) => showStringByLength(record?.projectName ?? '', 12)
                    },
                    {
                        label: <><span className={modules.span}></span>合同信息</>,
                        key: 'contractOption',
                        hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || ![1, 3].includes(detailState?.sceneType),
                        getTitColor: !todoTask?.editableFieldTags?.includes('contractOption') ? false : detailState?.contractOption !== 1,
                        render: (record: { [key: string]: string }) => {
                            let disabled = !todoTask?.editableFieldTags?.includes('contractOption') ? true : detailState?.contractOption == 1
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
                                (dict.finance_price_application_contract_option && record?.contractOption) ? dict.finance_price_application_contract_option[record?.contractOption] : ''
                        }
                    },
                    {
                        label: '关联合同',
                        key: 'contractOption',
                        hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || changeInput.contractOption.val != 1,
                        render: (record: { [key: string]: string }) => record?.contractName ?? ''
                    },
                    {
                        label: '合同文件',
                        key: 'contractFile',
                        hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || changeInput.contractOption.val != 2,
                        render: (record: { contractFile: { id: number }, explainFile: {} }) => {
                            let list = {}
                            if ([2, 5].includes(detailState?.sceneType) && todoTask?.editableFieldTags?.includes('contractOption') && detailState?.contractOption !== 1) {
                                list = record?.contractFile?.id ? record?.contractFile : record?.explainFile
                            } else {
                                list = record?.contractFile
                            }
                            return getInlineUpload(list)
                        }
                    },
                    {
                        label: '无合同说明',
                        key: 'explainFile',
                        hidden: !todoTask?.visibleFieldTags?.includes('contractOption') || changeInput.contractOption.val != 3 ,
                        render: (record: { contractFile: {}, explainFile: { id: number } }) => {
                            let list = {}
                            if ([2, 5].includes(detailState?.sceneType) && todoTask?.editableFieldTags?.includes('contractOption') && detailState?.contractOption !== 1) {
                                list = record?.explainFile?.id ? record?.explainFile : record?.contractFile
                            } else {
                                list = record?.explainFile
                            }
                            return getInlineUpload(list)
                        }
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
                            record?.attachmentFileVOList?.map((i: any) => {
                                fileList.push({
                                    name: i?.name ?? '',
                                    customName: getFileCustomName(i?.name),
                                    size: 0,
                                    id: i?.id,
                                    src: ''
                                })
                                fileNameList[i?.id] = i.name
                            })
                            //  return <div style={{ maxWidth: '100%' }}>
                            //     <FileView value={
                            //         record?.attachmentFileVOList?.map((i: { name: string, ossUrl: string, id: number }) => {
                            //             return {
                            //                 fileName: i?.name ?? '',
                            //                 ossUrl: i.ossUrl,
                            //                 id: i?.id,
                            //             }
                            //         })
                            //     } />
                            // </div>
                            return <div className='fileVO' style={{ width: '100%' }}>
                                <InlineUpload
                                    accept={'.7z,.zip,.rar,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg'}
                                    maxNum={10}
                                    multiple={true}
                                    singleMaxSize={10}
                                    singleDocumentMaxSize={100}
                                    allMaxSize={100}
                                    value={fileList}
                                    isTiled
                                    downloadFileFromID={async (id: number) => {
                                        financeFileDownLoad(id).then(({ data }) => {
                                            downloadFileFromStream(data, fileNameList[id])
                                        })
                                        // const file = record?.attachmentFileVOList.find((i: any) => i?.id === id)
                                        // downloadLargeFilefn(file)
                                    }}
                                    disable={true}
                                />
                            </div>
                        }
                    },
                ]
            }
        ]
    }, [todoTask, detailState])


    // useEffect(info, [todoTask, detailState])

    // useEffect(getOrgTreeOption, [])
    return (
        <>
            {
                detailConf().map((i, index: number) => {
                    const detailTitle = <div key={index} style={{ marginTop: index > 0 ? '64px' : '' }}>
                        <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>{i.title}</span>} />
                        <Descriptions column={3} colon={false}>
                            {i.list.map((e: {
                                key: string,
                                label: string | JSX.Element,
                                span?: number,
                                hidden?: boolean,
                                getTitColor?: boolean | string,
                                noColon?: boolean | string,
                                render?: (detailState: any) => JSX.Element | string,
                            }, eIndex: number) => {
                                return !e.hidden ? <Descriptions.Item
                                    key={eIndex}
                                    className={!e.noColon ? modules?.['priceApply_DescriptionsItem_after'] : ''}
                                    styles={{
                                        label: {
                                            justifyContent: 'right',
                                            width: 160,
                                            color: e.getTitColor ? '#333333' : '#9D9D9D',
                                            fontWeight: e.getTitColor ? '' : '600',
                                        }
                                    }}
                                    span={e.span ? e.span : 1}
                                    label={e.label}
                                >
                                    <span style={{ alignItems: 'center', width: '100%', display: 'inline-flex' }}>{e.render ? e.render(detailState) : detailState?.[e.key] || '--'}</span>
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