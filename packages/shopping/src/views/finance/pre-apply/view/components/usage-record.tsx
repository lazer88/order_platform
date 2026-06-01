import useLocation from '@/hooks/use-location'
import { Table, Tooltip } from '@shared/deps/antd'

import HeadForm from '@/components/header-form'
import { useMemoizedFn } from 'ahooks'
import { PriceListType } from '../interface'
import { useRef, useState } from 'react'
import { formatTime } from '@/utils/common'

export default ({ recordData, dict, detailState }: { recordData: any, dict: any, detailState: any }) => {
    const headFormRef = useRef<any>(null)
    const { state } = useLocation()

    const priceListFormHead = (type?: number) => {
        return {
            model: {
                type: 'string',
                title: '商品型号',
                max: 100,
                widget: 'input',
                placeholder: '请输入商品型号',
                props: {
                    allowClear: true
                }
            },
            code: {
                type: 'string',
                title: '商品编码',
                max: 100,
                widget: 'input',
                placeholder: '请输入商品编码',
                props: {
                    allowClear: true
                }
            },
            codes: {
                type: 'string',
                title: '使用价格申请单',
                max: 100,
                widget: 'input',
                hidden: type !== 1,
                placeholder: '请输入价格编号',
                labelCol: 10,
                props: {
                    allowClear: true,
                }
            },

        }
    }

    const [usageQuerySelect, setUsageQuerySelect] = useState<{ showQuery: boolean, rowList: PriceListType[] }>({
        showQuery: false,
        rowList: []
    })

    const tabColumnsOne = useMemoizedFn(() => {
        const colList = {
            col_1: {
                title: '序号',
                dataIndex: 'index',
                width: 70,
                render: (text: string, record: any, index: number) => <>{index + 1}</>
            },
            col_2: {
                title: '版本号',
                dataIndex: 'forecastQuotationVersion',
                width: 100,
                render: (text: string) => text ? text : '--'
            },
            col_3: {
                title: '关联咨询单',
                dataIndex: 'forecastQuotationConsultItemCode',
                width: 100,
                render: (text: string) => text ? text : '--'
            },
            col_4: [
                {
                    title: '商品型号',
                    dataIndex: 'forecastQuotationCommodityModel',
                    width: 120,
                    render: (text: string) => text ? text : '--'
                },
                {
                    title: '商品编码',
                    dataIndex: 'forecastQuotationCommodityCode',
                    width: 120,
                    render: (text: string) => text ? text : '--'
                },
                {
                    title: '规格',
                    width: 170,
                    render: (text: string, record: any) => {
                        const tit = record.forecastQuotationPropertyPairVOList?.map((i: { propertyName: string, value: string }, index: number) => {
                            return record.forecastQuotationPropertyPairVOList?.[index + 1] ? `${i.propertyName} : ${i.value},` : `${i.propertyName} : ${i.value}`
                        })
                        return record.forecastQuotationPropertyPairVOList?.length > 0 ? <Tooltip
                            placement="topLeft"
                            title={<div style={{ padding: '12px' }}>
                                <div>{record.forecastQuotationDisplayName}</div>
                                <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                                <div>{tit}</div>
                            </div>} color="#fff" styles={{
                                root: { minWidth: '300px', maxWidth: '450px' },
                                body: { color: '#333' }
                            }}>
                            {record.forecastQuotationDisplayName?.length > 12 ? `${record.forecastQuotationDisplayName.slice(0, 12)}...` : record.forecastQuotationDisplayName}
                        </Tooltip> : '--'
                    }
                },
                {
                    title: '生产用编码',
                    width: 170,
                    dataIndex: 'forecastQuotationProductionCode',
                    render: (text: string, record: PriceListType) => text ? text : '--'
                },
                {
                    title: '使用价格申请单',
                    width: 170,
                    dataIndex: 'priceApplicationPriceCode'
                },
                {
                    title: '场景类型',
                    dataIndex: 'priceApplicationSceneType',
                    width: 120,
                    render: (text: string) => text ? dict?.finance_price_application_scene_type?.[text] : '--'
                },
                {
                    title: '申请方',
                    width: 120,
                    dataIndex: 'priceApplicationApplicantName',
                },
                {
                    title: '使用数量',
                    width: 120,
                    dataIndex: 'priceApplicationUsedQuantity',
                },
                {
                    title: '使用时间',
                    dataIndex: 'priceApplicationUsedTime',
                    width: 180,
                    render: (text: string) => text ? formatTime(text) : ''
                },
            ],
        }
        return [
            colList.col_1,
            colList.col_2,
            ...[1].includes(detailState?.sceneType) ? [colList.col_3] : [],
            ...colList.col_4,
        ]

    })

    const submits = useMemoizedFn((e: { [key: string]: string }) => {
        let list: PriceListType[] = []

        if (!e.code && !e.model && !e.codes) {
            setUsageQuerySelect({ showQuery: false, rowList: [] })
        } else {
            list = recordData?.filter((i: any) => (e.model ? i.forecastQuotationCommodityModel.toLowerCase().includes(e.model.toLowerCase()) : true) && (e.code ? i.forecastQuotationCommodityCode.includes(e.code) : true) && (e.codes ? i.priceApplicationPriceCode.includes(e.codes) : true))
            setUsageQuerySelect({ showQuery: true, rowList: list })
        }
    })

    const resetParamss = useMemoizedFn(() => {
        headFormRef.current?.current.resetFields()
        setUsageQuerySelect({ showQuery: false, rowList: [] })
    })

    return (
        <>
            <div>
                <HeadForm
                    schema={priceListFormHead(1)}
                    submit={(e: { [key: string]: string }) => {
                        submits(e)
                    }}
                    reset={() => resetParamss()}
                    hasDivider={false}
                    colon={false}
                    ref={headFormRef}
                ></HeadForm>
                <Table
                    columns={tabColumnsOne()}
                    dataSource={usageQuerySelect.showQuery ? usageQuerySelect.rowList : recordData}
                    rowKey="id"
                    pagination={false}
                    scroll={{
                        x: 1600,
                        y: window.innerHeight - Number(['approval'].includes(state?.type) ? 262 : 197)
                    }}
                ></Table>
            </div>
        </>
    )
}