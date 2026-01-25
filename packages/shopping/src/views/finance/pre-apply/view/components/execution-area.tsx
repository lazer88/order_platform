import { Button, Descriptions, Space, Table, Tooltip } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'
import HeadForm from '@/components/header-form'
import { useMemoizedFn } from 'ahooks'
import { PriceListType } from '../interface'
import { useEffect, useRef, useState } from 'react'
import { Input } from 'form-render'
import { getApprovalRegionScope, getRegionScope } from '@/api/finance/pre-apply'

export default ({ dict, detailState }: { dict: any, detailState: any }) => {
    console.log("** ~~ detailState:", detailState)
    const { state } = useLocation()

    const [usageQuerySelect, setUsageQuerySelect] = useState<{ showQuery: boolean, rowList: PriceListType[] }>({
        showQuery: false,
        rowList: []
    })

    const [recordData, setRecordData] = useState<any>([])

    const tabColumns = [
        {
            title: '序号',
            dataIndex: 'index',
            width: 70,
            render: (text: string, record: any, index: number) => <>{index + 1}</>
        },
        {
            title: '商用区域所在地',
            dataIndex: 'commercialAreaLocation',
            width: 200,
            render: (text: string) => text ? text : '--'
        },
        {
            title: '客户名称',
            dataIndex: 'channelOutletsName',
            render: (text: string) => text ? text : '--'
        },
    ]

    const submits = useMemoizedFn((e: string) => {
        setCustomerName(e)
        let list: PriceListType[] = []
        if (!e) {
            setUsageQuerySelect({ showQuery: false, rowList: [] })
        } else {
            list = recordData?.filter((i: any) => (e ? i.channelOutletsName.toLowerCase().includes(e.toLowerCase()) : true))
            setUsageQuerySelect({ showQuery: true, rowList: list })
        }
    })

    const resetParamss = useMemoizedFn(() => {
        setCustomerName('')
        setUsageQuerySelect({ showQuery: false, rowList: [] })
    })

    const [channelOutletsName, setCustomerName] = useState<string>('')

    const getInfo = useMemoizedFn(() => {
        // if (state?.type === 'approval') {
        //     getApprovalRegionScope({ forecastQuotationId: state?.id ?? 0 }).then((res) => {
        //         setRecordData(res.data)
        //     })
        // } else {
            getRegionScope({ forecastQuotationId: state?.id ?? 0 }).then((res) => {
                setRecordData(res.data)
            })
        // }
    })

    useEffect(() => {
        getInfo()
    }, [])
    return (
        <>
            <div>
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
                        span={3}
                        label={'区域范围'}
                    >
                        {detailState.regionScopeConfig ? dict?.finance_forecast_quotation_region_scope_config?.[detailState.regionScopeConfig] : '--'}
                    </Descriptions.Item>
                    <Descriptions.Item
                        styles={{
                            label: {
                                color: '#9D9D9D',
                                justifyContent: 'right',
                                width: 160,
                                fontWeight: 'bold'
                            }
                        }}
                        span={3}
                        label={<div
                            style={{ height: '32px', lineHeight: '32px', display: 'flex', alignItems: 'center' }}
                        >
                            {'客户名称'}
                        </div>}
                    >
                        <div
                            style={{ width: '100%', justifyContent: 'space-between', alignItems: 'center', display: 'flex' }}

                        >
                            <Input
                                placeholder="请输入客户名称"
                                value={channelOutletsName}
                                style={{ width: 300 }}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomerName(e.target.value)}
                            ></Input>
                            <Space>
                                <Button type="primary" ghost onClick={resetParamss}>重置</Button>
                                <Button type="primary" onClick={() => submits(channelOutletsName)}>查询</Button>
                            </Space>
                        </div>
                    </Descriptions.Item>
                </Descriptions>

                <Table
                    style={{ marginTop: '32px' }}
                    columns={tabColumns}
                    dataSource={usageQuerySelect.showQuery ? usageQuerySelect.rowList : recordData}
                    rowKey="id"
                    pagination={false}
                    scroll={{
                        y: window.innerHeight - Number(['approve'].includes(state?.type) ? 262 : 197)
                    }}
                ></Table>
            </div>
        </>
    )
}