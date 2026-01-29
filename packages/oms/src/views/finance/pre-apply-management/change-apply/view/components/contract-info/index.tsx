import TitleBar from "@/components/title-bar"
import { showStringByLength } from "@/utils/common"
import { Descriptions, message, Table } from '@shared/deps/antd'
import { useEffect, useState } from '@shared/deps/react'
import type { ColumnsType } from '@shared/deps/antd'
import InlineUpload from "@/components/form-render/components/inline-upload"
import { getContractInfo } from "@/api/finance/price-apply"
import dayjs from '@shared/deps/dayjs'
import { useMemoizedFn } from '@shared/deps/ahooks'
import { downloadLargeFile } from "@shared/src/views/price-apply/config"
import { getFileCustomName } from "@/views/finance/price-apply/components/const"

interface props {
    detailState: { [key: string]: any },
    dict: any
}


export default ({ detailState, dict }: props) => {
    const [contractInfo, setContractInfo] = useState<any>({})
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
                    render: (val: any) => val.contractType ? dict.contract_type[val.contractType] : ''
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
            render: (text: string) => dict.contract_terms_type[text] ?? ''
        },
        {
            title: '金额类型',
            dataIndex: 'priceType',
            render: (text: string) => dict.contract_price_type[text] ?? ''
        },
        {
            title: '比例',
            dataIndex: 'ratio',
            render: (text: string) => text ? `${text}%` : ''
        },
        {
            title: '打款条件',
            dataIndex: 'paymentCollectionCondition',
            render: (text: string) => dict.contract_payment_collection_condition[text] ?? ''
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

    const getContractInfoDetail = useMemoizedFn(() => {
        getContractInfo(detailState?.contractId).then((res) => {
            setContractInfo(res.data)
        })
    })
    useEffect(() => {

        getContractInfoDetail()

    }, [detailState?.contractId])

    return (
        <>
            <TitleBar label={<span style={{ fontWeight: 'bold', fontSize: '14px' }}>合同概况</span>} />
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
                                            width: 160,
                                        }
                                    }}
                                    span={e.span ? e.span : 1}
                                    label={e.label}
                                >
                                    {e.render ? e.render(contractInfo) || '--' : contractInfo?.[e.key] || '--'}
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
                dataSource={contractInfo?.contractPerformanceClauseDTOList || []}
                rowKey="id"
                pagination={false}
            ></Table>
        </>
    )
}