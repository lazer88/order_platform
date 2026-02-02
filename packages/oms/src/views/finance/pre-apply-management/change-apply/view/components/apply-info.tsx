import { getApplyInfo } from "@/api/finance/forecast/change-apply"
import InlineUpload from "@/components/form-render/components/inline-upload"
import { showStringByLength } from "@/utils/common"
import { getFileCustomName } from "@/views/finance/price-apply/components/const"
import { useMemoizedFn } from "@shared/deps/ahooks"
import { Descriptions, message } from "@shared/deps/antd"
import dayjs from "@shared/deps/dayjs"
import { isBoolean } from "@shared/deps/lodash"
import { useEffect, useState } from "@shared/deps/react"
import { downloadLargeFile } from "@shared/src/views/price-apply/config"

export default (({dict,id  }: any) => {
    const [detailState, setDetailState] = useState<any>()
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
    useEffect(() => {
        id&& getApplyInfo(id).then(res => {
             setDetailState(res.data)
         })

    }, [id])
    const config = [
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
                    render: (record: { [key: string]: string }) => record?.correspondingBusinessDeptName ?? '--'
                },
                {
                    label: '场景类型',
                    key: 'sceneType',
                    render: (record: { [key: string]: string }) => (dict.finance_forecast_quotation_scene_type && record?.sceneType) ? dict.finance_forecast_quotation_scene_type[record?.sceneType] : ''
                },
                {
                    label: '申请特批',
                    key: 'specialApproval',
                    span: detailState?.isSpecialApproval ? 1 : 2,
                    // hidden: detailState?.status !== 23,
                    render: (record: { [key: string]: string }) => record?.isSpecialApproval ? '是' : '否'
                },
                {
                    label: '特批说明',
                    key: 'fileVO',
                    hidden: !detailState?.isSpecialApproval,
                    render: (record: any) => {
                        return <div style={{ width: '100%' }}>
                            <InlineUpload
                                maxNum={1}
                                singleMaxSize={10}
                                singleDocumentMaxSize={100}
                                allMaxSize={100}
                                value={[{
                                    name: record?.specialFileVO?.name ?? '',
                                    customName: getFileCustomName(record?.specialFileVO?.name),
                                    size: 0,
                                    id: record?.specialFileVO?.id,
                                    src: ''
                                }]}
                                downloadFileFromID={(id: number) => {
                                    // financeFileDownLoad(id).then(({ data }) => {
                                    //     downloadFileFromStream(data, record?.fileVO?.name ?? '')
                                    // })
                                    downloadLargeFilefn(record?.specialFileVO)

                                }}
                                disabled={true} />
                        </div>
                    }
                },
                {
                    label: '关联项目',
                    key: 'projectName',
                    hidden: !detailState?.projectId,
                    render: (record: { [key: string]: string }) => showStringByLength(record?.projectName ?? '', 12)
                },
                {
                    label: '合同信息',
                    key: 'contractFile',
                    render: (record: any) => {
                        return <div style={{ width: '100%', display: 'flex' }}>
                                <div style={{ flexShrink: 0}}>{(dict.finance_price_application_contract_option && record?.contractOption) ? dict.finance_price_application_contract_option[record?.contractOption] : '--'}</div>
                            </div>
                    }
                    },
                    {
                        label: '关联合同',
                        key: 'contractName',
                            hidden: detailState?.contractOption != 1,
                        render: (record:any) => showStringByLength(record?.contractName,12)
                    },{
                        label: '合同文件',
                        hidden: detailState?.contractOption != 2,
                        render: (record: any) => {
                        return <div style={{ width: '100%', display: 'flex' }}>
                                <InlineUpload
                                    maxNum={1}
                                    singleMaxSize={10}
                                    singleDocumentMaxSize={100}
                                    allMaxSize={100}
                                    value={[{
                                        name: record?.contractFile?.name ?? '',
                                        customName: getFileCustomName(record?.contractFile?.name),
                                        size: 0,
                                        id: record?.contractFile?.id,
                                        src: ''
                                    }]}
                                    downloadFileFromID={(id: number) => {
                                        // financeFileDownLoad(id).then(({ data }) => {
                                        //     downloadFileFromStream(data, record?.fileVO?.name ?? '')
                                        // })
                                        downloadLargeFilefn(record?.contractFile)

                                    }}
                                    disabled={true} />
                            </div>
                    }
                    },
                    {
                        label: '无合同说明',
                        hidden: detailState?.contractOption != 3,
                        render: (record: any) => {
                        return <div style={{ width: '100%', display: 'flex' }}>
                                <InlineUpload
                                    maxNum={1}
                                    singleMaxSize={10}
                                    singleDocumentMaxSize={100}
                                    allMaxSize={100}
                                    value={[{
                                        name: record?.explainFile?.name ?? '',
                                        customName: getFileCustomName(record?.explainFile?.name),
                                        size: 0,
                                        id: record?.explainFile?.id,
                                        src: ''
                                    }]}
                                    downloadFileFromID={(id: number) => {
                                        // financeFileDownLoad(id).then(({ data }) => {
                                        //     downloadFileFromStream(data, record?.fileVO?.name ?? '')
                                        // })
                                        downloadLargeFilefn(record?.explainFile)

                                    }}
                                    disabled={true} />
                            </div>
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
                        return <div style={{ width: '100%' }}>
                            {record?.attachmentFileVOList?.length == 0 ? '--':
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
                            />}
                        </div>
                    }
                },
]
            
    return <Descriptions column={3} colon={false}>
                            {config.map((e, eIndex: number) => {
                                return !e.hidden ? <Descriptions.Item
                                    key={eIndex}
                                    // className={!e.noColon ? modules?.['priceApply_DescriptionsItem_after'] : ''}
                                    styles={{
                                        label: {
                                            justifyContent: 'right',
                                            width: 160,
                                            alignItems: 'center',
                                            // color: e.getTitColor ? '#333333' : '#9D9D9D',
                                            // fontWeight: e.getTitColor ? '' : '600'
                                        }
                                    }}
                                    span={e.span ? e.span : 1}
                                    label={<>{e.label}</>}
                                >
                                    <span style={{ alignItems: 'center', width: '100%', display: 'inline-flex' }}>{e.render ? e.render(detailState) : detailState?.[e.key] || '/'}</span>
                                </Descriptions.Item> : null
                            })}
                        </Descriptions>
})
