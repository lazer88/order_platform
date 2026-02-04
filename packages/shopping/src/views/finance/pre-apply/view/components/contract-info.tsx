import TitleBar from "@/components/title-bar"
import { downloadFileFromStream, showStringByLength } from "@/utils/common"
import { Descriptions, message, Table } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import type { ColumnsType } from '@shared/deps/antd'
import InlineUpload from "@/components/form-render/components/inline-upload"
import { financeFileDownLoad } from "@/api/finance/price-apply"
import dayjs from '@shared/deps/dayjs'
import modules from "../index.module.scss"
import { useLocation } from "react-router-dom"
import { useMemoizedFn } from '@shared/deps/ahooks'
import { downloadLargeFile } from "@shared/src/views/price-apply/config"
import { getFileCustomName } from "@/views/finance/price-apply/components/const"
import { getApprovalContractRecords, getContractRecords } from "@/api/finance/pre-apply"

interface props {
    detail?: any
    detailState: { [key: string]: any },
    contractTable: any,
    dict: any
}

interface infoType {
    recordByName: string
    recordTime: string
    operate: string
    contractOption: number
    contractOptions: number
    operation: number
    contractName?: string
}

export default ({ detailState, contractTable, dict, detail }: props) => {
    const { state } = useLocation()
    const [contractInfoTable, setContractInfoTable] = useState<infoType[]>([])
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
    const detailConf = [
        {
            title: '合同情况',
            list: [
                {
                    label: '合同编号',
                    key: 'contractNo',
                },
                {
                    label: '合同名称',
                    key: 'contractName',
                    render: (val: any) => showStringByLength(val.contractName ?? '', 12)
                },
                {
                    label: '合同类型',
                    key: 'contractType',
                    render: (val: any) => val.contractType ? dict?.contract_type?.[val.contractType] : ''
                },
                {
                    label: '签约甲方',
                    key: 'partyAName',
                    render: (val: any) => showStringByLength(val.contractSignTypeDTO?.partyAName ?? '', 12)
                },
                {
                    label: '签约时间',
                    key: 'signTime',
                    render: (val: any) => val.signTime ? dayjs(val.signTime).format('YYYY-MM-DD HH:mm:ss') : ''
                },
                {
                    label: '负责质保',
                    key: 'isResponsibleQa',
                    render: (val: any) => typeof val.isResponsibleQa == 'boolean' ? val.isResponsibleQa ? '是' : '否' : ''
                },
                {
                    label: '合同含税总价(元)',
                    key: 'contractTotalTaxPrice',
                },
                {
                    label: '设备总价(元)',
                    key: 'devicePrice',
                },
                {
                    label: '安装费用(元)',
                    key: 'installPrice',
                },
            ]
        }
    ]
    const tabColumns: ColumnsType<{}> = [
        {
            title: '条款',
            dataIndex: 'termsType',
            render: (text: string) => dict?.contract_terms_type?.[text] ?? ''
        },
        {
            title: '金额类型',
            dataIndex: 'priceType',
            render: (text: string) => dict?.contract_price_type?.[text] ?? ''
        },
        {
            title: '比例',
            dataIndex: 'ratio',
            render: (text: string) => text ? `${text}%` : ''
        },
        {
            title: '打款条件',
            dataIndex: 'paymentCollectionCondition',
            render: (text: string) => dict?.contract_payment_collection_condition?.[text] ?? ''
        },
    ]

    const tabInfoColumns: ColumnsType<{}> = [
        {
            title: '序号',
            render: (text: string, record, index) => index + 1
        },
        {
            title: '更新人',
            dataIndex: 'recordByName',
        },
        {
            title: '更新时间',
            dataIndex: 'recordTime',
            render: (text: number) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : ''
        },
        {
            title: '更新操作',
            dataIndex: 'operation',
            render: (text: string) => dict?.finance_price_application_contract_record_operation?.[text] ?? ''
        },
        {
            title: '合同情况',
            dataIndex: 'contractOption',
            render: (text: string) => text ? dict?.finance_price_application_contract_option?.[text] ?? '--' : '--'
        },
        {
            title: '合同信息',
            dataIndex: 'info',
            render: (text: string, record: any) => {
                const fn = () => {
                    if (![1, 2, 3].includes(record?.contractOption)) return '--'
                    if (record?.contractOption == 1) { // 关联合同
                        return <div>
                            <span style={{ color: '#9D9D9D', fontWeight: 'bold' }}>合同名称:</span>
                            <span>{showStringByLength(record?.contractName, 12)}</span>
                        </div>
                    } else {
                        return <div style={{ width: '100%' }}>
                            <span style={{ color: '#9D9D9D', fontWeight: 'bold' }}>{record?.contractOption == 2 ? '合同文件' : '无合同说明'}：</span>
                            <div style={{ display: 'inline-block', minWidth: '280px' }} className={modules.expandedTableUploads}>
                                {getInlineUpload(record?.fileVO)}
                            </div>
                        </div>

                    }
                }
                return fn()
            }
        },
    ]
    const getInlineUpload = useMemoizedFn((val: any) => {
        return <InlineUpload
            maxNum={1}
            singleMaxSize={10}
            singleDocumentMaxSize={100}
            allMaxSize={100}
            value={[{
                name: val?.name ?? '',
                customName: getFileCustomName(val?.name ?? ''),
                size: 0,
                id: val?.id,
                src: ''
            }]}
            downloadFileFromID={(id: number) => {
                // financeFileDownLoad(id).then(({ data }) => {
                //     downloadFileFromStream(data, val?.name ?? '')
                // })
                downloadLargeFilefn(val)

            }}
            disable={true} />
    })

    useEffect(() => {
        if (['approval'].includes(state?.type)) {
            getApprovalContractRecords({ forecastQuotationId: state?.id ?? 0 }).then((res) => {
                setContractInfoTable(res.data)
            })
        } else {
            getContractRecords({ forecastQuotationId: state?.id ?? 0 }).then((res) => {
                setContractInfoTable(res.data)
            })
        }
    }, [])

    return (
        <>
            {(Number(detail?.contractOption) !== 1) ? <>
                <TitleBar label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>合同概况</span>} />
                <Descriptions column={3} colon>
                    <Descriptions.Item
                        styles={{
                            label: {
                                color: '#9D9D9D',
                                justifyContent: 'right',
                                width: 160,
                                fontWeight: 'bold'
                            }
                        }}
                        label={detail?.contractOption ? '合同文件' : '合同信息'}
                        span={3}
                    >
                        <div style={{ width: '100%' }}>
                            <div style={{ width: '260px' }}>
                                {detail?.contractOption ?
                                    getInlineUpload(Number(detail?.contractOption) === 2 ? detail?.contractFile : detail?.explainFile)
                                    : '--'
                                }
                            </div>
                        </div>
                    </Descriptions.Item>
                </Descriptions>
            </> : <>
                {
                    detailConf.map((i, index: number) => {
                        const detailTitle = <div key={index}>
                            <TitleBar label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>{i.title}</span>} />
                            <Descriptions column={3} colon>
                                {i.list.map((e: { key: string, label: string, span?: number, render?: (detailState: any) => JSX.Element | string, hidden?: boolean }, eIndex: number) => {
                                    return !e.hidden ? <Descriptions.Item
                                        key={eIndex}
                                        styles={{
                                            label: {
                                                color: '#9D9D9D',
                                                justifyContent: 'right',
                                                fontWeight: 'bold',
                                                width: 160,
                                            }
                                        }}
                                        span={e.span ? e.span : 1}
                                        label={e.label}
                                    >
                                        {e.render ? e.render(detailState) || '--' : detailState[e.key] || '--'}
                                    </Descriptions.Item> : null
                                })}
                            </Descriptions>
                        </div>
                        return detailTitle
                    })
                }
                <TitleBar style={{ marginTop: '64px' }} label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>履约条款</span>} />
                <Table
                    columns={tabColumns}
                    dataSource={contractTable}
                    rowKey="id"
                    pagination={false}
                ></Table>
            </>
            }
            {
                ['view'].includes(state?.type) ?
                    <>
                        <TitleBar style={{ marginTop: '64px' }} label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>合同信息记录</span>} />
                        <Table
                            columns={tabInfoColumns}
                            dataSource={contractInfoTable}
                            rowKey="id"
                            pagination={false}
                        ></Table>
                    </> : null
            }
        </>
    )
}