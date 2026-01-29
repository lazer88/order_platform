import InlineUpload from '@/components/form-render/components/inline-upload'
import TitleBar from '@/components/title-bar'
import { Descriptions, Input, message, Radio, Select, TreeSelect } from '@shared/deps/antd'
import { ChangeEvent, useEffect, useState } from '@shared/deps/react'
import { useLocation } from 'react-router-dom'
import dayjs from '@shared/deps/dayjs'
import { financeFileDownLoad, getDeptOrgTree } from "@/api/finance/price-apply";
import modules from '../index.module.scss'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { todoTaskType } from '@/views/approval/finance-price-application/view/interface'
import { isBoolean, isNumber } from '@shared/deps/lodash'
import { downloadLargeFile } from '@shared/src/views/price-apply/config'
import { downloadFileFromStream, showStringByLength } from '@/utils/common'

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

interface ChunkDownloadProgress {
    totalChunks: number;
    downloadedChunks: number;
    overallProgress: number;
    status: 'idle' | 'downloading' | 'combining' | 'completed' | 'error';
}

export default (props: props) => {

    const { detailState, dict, todoTask, valInput, setValInput } = props
    // console.log("** ~~ detailState:", detailState)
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

    const { state } = useLocation()

    const getFileCustomName = useMemoizedFn((val?: string) => {
        const name = val ?? ''
        const newName = [name.slice(0, name.lastIndexOf('.')), name.slice(name.lastIndexOf('.'))]
        const customName = newName[0].length > 12 ? `...${newName[0].slice(newName[0].length - 12)}${newName[1]}` : name ?? ''
        return val ? customName : ''
    })

    const detailConf = [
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
                    render: (record: { [key: string]: string }) => isNumber(record.productLineValue) ? dict?.commodity_product_line_value?.[record.productLineValue] : record.productLineValue
                },
                {
                    label: '所属人',
                    key: 'ownerName',
                    render: (record: { [key: string]: string }) => showStringByLength(record.ownerName, 5)
                },
                {
                    label: '所属组织',
                    key: 'ownerOrgName',
                    render: (record: { [key: string]: string }) => showStringByLength(record.ownerOrgName, 12)
                },
            ]
        },
        {
            title: '申请信息',
            list: [

                {
                    label: '场景类型',
                    key: 'sceneType',
                    render: (record: { [key: string]: string }) => (dict?.finance_forecast_quotation_scene_type && record?.sceneType) ? dict?.finance_forecast_quotation_scene_type?.[record?.sceneType] : ''
                },
                {
                    label: '申请特批',
                    span: detailState?.status === 23 || detailState.isSpecialApproval ? 1 : 2,
                    key: 'isSpecialApproval',
                    render: (record: { [key: string]: string }) => isNumber(record?.isSpecialApproval) ? record.isSpecialApproval ? '是' : '否' : ''
                },
                {
                    label: '特批说明',
                    key: 'fileVO',
                    hidden: !detailState.isSpecialApproval,
                    render: (record: any) => {
                        return record?.specialFileVO ? <div style={{ width: '100%' }}>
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
                                    //     downloadFileFromStream(data, record.specialFileVO?.name ?? '')
                                    // })
                                    downloadLargeFilefn(record.specialFileVO)
                                }}
                                disabled={true} />
                        </div> : ''
                    }
                },
                {
                    label: '预计提货时间',
                    key: 'estimateDeliveryTime',
                    render: (record: { [key: string]: string }) => record.estimateDeliveryTime ? dayjs(record.estimateDeliveryTime).format('YYYY-MM-DD') : '--'
                },
                {
                    label: '业务科室',
                    span: 2,
                    key: 'correspondingBusinessDeptName',
                    render: (record: { [key: string]: string }) => record.correspondingBusinessDeptName ?? '--'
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

                        return fileList?.length ? <div className='fileVO' style={{ width: '100%' }}>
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
                                disabled={true}
                            />
                        </div> : ''
                    }
                },
            ]
        }
    ]


    // useEffect(info, [todoTask, detailState])

    return (
        <>
            {
                detailConf.map((i, index: number) => {
                    const detailTitle = <div
                        key={index}
                        // style={{ marginTop: index > 0 && !['approve', 'ASapprove'].includes(state?.type) ? '64px' : '' }}>
                        style={{ marginTop: index > 0 ? '64px' : '' }}>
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
                                    className={!e.noColon ? modules?.['preApply_DescriptionsItem_after'] : ''}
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
                                    <span style={{ alignItems: 'center', width: '100%', display: 'inline-flex' }}>{e.render ? e.render(detailState) : detailState[e.key] || '/'}</span>
                                </Descriptions.Item> : null
                            })}
                        </Descriptions>
                    </div>
                    return state?.type === 'approval' ? index === 0 ? <></> : detailTitle : detailTitle
                })
            }
        </>
    )
}