import InlineUpload from '@/components/form-render/components/inline-upload'
import TitleBar from '@/components/title-bar'
import { downloadFileFromStream, showStringByLength } from '@/utils/common'
import { Descriptions, Input, message, Radio, Select, TreeSelect, CheckboxOptionType } from '@shared/deps/antd'
import { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { financeFileDownLoad, getDeptOrgTree } from "@/api/finance/price-apply";
import modules from '../../../../price-apply/components/const.module.scss'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { isBoolean, isNumber } from '@shared/deps/lodash'
import { downloadLargeFile } from '@shared/src/views/price-apply/config'
import { getApplyInfoForChangeApply } from '@/api/finance/apply-change'
import { IForecastQuotationApplyVO } from '@/interface/finance/apply-change'
import { applyChangeApiMap, ApplyChangeType } from '../../const'
import { todoTaskType } from '../../../components/interface'

interface props {
    id: number
    dict: any
    todoTask?: todoTaskType
    valInput?: object
    setValInput?: Function
    type: ApplyChangeType
    detailState?: any
}
interface Option {
    name: string | number
    id: number
    children?: Option[]
}

const ApplyInfo = (props: props) => {

    const { id, dict, valInput, setValInput, type, detailState, todoTask } = props
    const [fileDownStatus, setFileDownStatus] = useState(true)
    const [infoData, setInfoData] = useState<IForecastQuotationApplyVO>()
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

    useEffect(() => {
        if (id) {
            getInfo()
        }
    }, [id])

    const getInfo = useMemoizedFn(() => {
        applyChangeApiMap.applyInfo[type](id).then(({ data }) => {
            setInfoData(data)
        })
    })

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
    const { state } = useLocation()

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
                    // financeFileDownLoad(id).then(({ data }) => {
                    //     downloadFileFromStream(data, val?.name ?? '')
                    // })
                    downloadLargeFilefn(val)
                }}
                disable={true} />
        </div>
    })
    const [treeSleectlist, setTreeSleectlist] = useState<Option[]>([])

    const detailConf = [
        {
            title: '申请信息',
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
                    label: <>业务科室</>,
                    key: 'correspondingBusinessDeptName',
                    render: (record: { [key: string]: string }) => <div style={{ width: '100%' }}>
                        {
                            record.correspondingBusinessDeptName ?? '--'
                        }
                    </div >
                },
                {
                    label: '场景类型',
                    key: 'sceneType',
                    render: (record: { [key: string]: string }) => (dict.finance_forecast_quotation_scene_type && record.sceneType) ? dict.finance_forecast_quotation_scene_type[record.sceneType] : ''
                },
                {
                    label: '申请特批',
                    key: 'isSpecialApproval',
                    render: (record: { [key: string]: string }) => record.isSpecialApproval ? '是' : '否'
                },
                {
                    label: '特批说明',
                    key: 'specialFileVO',
                    hidden: !infoData?.isSpecialApproval,
                    render: (record: any) => {
                        if (!record.specialFileVO) return '--'
                        return <div style={{ width: '100%' }}>
                            <InlineUpload
                                maxNum={1}
                                singleMaxSize={10}
                                singleDocumentMaxSize={100}
                                allMaxSize={100}
                                value={[{
                                    name: record.specialFileVO?.name ?? '',
                                    customName: getFileCustomName(record.specialFileVO?.name),
                                    size: 0,
                                    id: record.specialFileVO?.id,
                                    src: ''
                                }]}
                                downloadFileFromID={(id: number) => {
                                    // financeFileDownLoad(id).then(({ data }) => {
                                    //     downloadFileFromStream(data, record.fileVO?.name ?? '')
                                    // })
                                    downloadLargeFilefn(record.specialFileVO)
                                }}
                                disable={true} />
                        </div>
                    }
                },
                {
                    label: '关联项目',
                    key: 'projectName',
                    render: (record: { [key: string]: string }) => showStringByLength(record.projectName ?? '--', 12)
                },
                {
                    label: '合同信息',
                    key: 'contractOption', // 审批页需要判断是否有合同信息查看字段
                    hidden: type === ApplyChangeType.Approve ? !todoTask?.visibleFieldTagsMap?.contractOption : false,
                    render: (record: { [key: string]: string }) => {
                        const disabled = true
                        const options = dict?.map?.finance_price_application_contract_option?.map((i: CheckboxOptionType) => { return { ...i, disabled: i.label === '关联合同' } })
                        return (dict.finance_price_application_contract_option && record.contractOption) ? dict.finance_price_application_contract_option[record.contractOption] : '--'
                    }
                },
                {
                    label: '合同文件',
                    key: 'contractFile',
                    hidden: (![1, 3].includes(detailState?.sceneType) || infoData?.contractOption !== 2) || (type === ApplyChangeType.Approve ? !todoTask?.visibleFieldTagsMap?.contractOption : false),
                    render: (record: { contractFile: { id: number }, explainFile: {} }) => {
                        return getInlineUpload(record?.contractFile)
                    }
                },
                {
                    label: '无合同说明',
                    key: 'explainFile',
                    hidden: (![1, 3].includes(detailState?.sceneType) || infoData?.contractOption !== 3) || (type === ApplyChangeType.Approve ? !todoTask?.visibleFieldTagsMap?.explainFile : false),
                    render: (record: { contractFile: {}, explainFile: { id: number } }) => {
                        return getInlineUpload(record?.explainFile)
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
                        if (!record.attachmentFileVOList?.length) return '--'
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
                                }}
                                disable={true}
                            />
                        </div>
                    }
                },
            ]
        }
    ]
    const getOrgTreeOption = useMemoizedFn(() => {
        getDeptOrgTree().then((res) => {
            setTreeSleectlist(res.data)
        })
    })

    useEffect(getOrgTreeOption, [])

    if (!infoData) return null

    return (
        <>
            {
                detailConf.map((i, index: number) => {
                    const detailTitle = <div key={index} style={{ marginTop: index > 0 && !['approve', 'ASapprove'].includes(state?.type) ? '64px' : '' }}>
                        {/* <TitleBar label={<span style={{ margin: '0', fontWeight: 'bold', fontSize: '14px' }}>{i.title}</span>} /> */}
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
                                            alignItems: 'center',
                                            color: e.getTitColor ? '#333333' : '#9D9D9D',
                                            fontWeight: e.getTitColor ? '' : '600',
                                        }
                                    }}
                                    span={e.span ? e.span : 1}
                                    label={e.label}
                                >
                                    <span style={{ alignItems: 'center', width: '100%', display: 'inline-flex' }}>{e.render ? e.render(infoData) : (infoData as any)?.[e.key] || '--'}</span>
                                </Descriptions.Item> : null
                            })}
                        </Descriptions>
                    </div>
                    return state?.type === 'approve' ? index === 0 ? <></> : detailTitle : detailTitle
                })
            }
        </>
    )
}

export default ApplyInfo