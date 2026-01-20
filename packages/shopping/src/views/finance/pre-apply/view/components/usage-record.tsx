import { Table, Tooltip } from '@shared/deps/antd'
import { useLocation } from 'react-router-dom'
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
                dataIndex: 'version',
                width: 100,
                render: (text: string) => text ? text : '--'
            },
            col_3: {
                title: '关联咨询单',
                dataIndex: 'consultationOrder',
                width: 100,
                render: (text: string) => text ? text : '--'
            },
            col_4: [
                {
                    title: '商品型号',
                    dataIndex: 'commodityModel',
                    width: 120,
                    render: (text: string) => text ? text : '--'
                },
                {
                    title: '商品编码',
                    dataIndex: 'commodityCode',
                    width: 120,
                    render: (text: string) => text ? text : '--'
                },
                {
                    title: '规格',
                    width: 170,
                    render: (text: string, record: any) => {
                        const tit = record.propertyPairVOList?.map((i: { propertyName: string, value: string }, index: number) => {
                            return record.propertyPairVOList?.[index + 1] ? `${i.propertyName} : ${i.value},` : `${i.propertyName} : ${i.value}`
                        })
                        return record.propertyPairVOList?.length > 0 ? <Tooltip
                            placement="topLeft"
                            title={<div style={{ padding: '12px' }}>
                                <div>{record.displayName}</div>
                                <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                                <div>{tit}</div>
                            </div>} color="#fff" styles={{
                                root: { minWidth: '300px', maxWidth: '450px' },
                                body: { color: '#333' }
                            }}>
                            {record.displayName?.length > 12 ? `${record.displayName.slice(0, 12)}...` : record.displayName}
                        </Tooltip> : '--'
                    }
                },
                {
                    title: '生产用编码',
                    width: 170,
                    dataIndex: 'productionCode',
                    render: (text: string, record: PriceListType) => text ? text : '--'
                },
                {
                    title: '使用价格申请单',
                    width: 170,
                    dataIndex: 'priceCode'
                },
                {
                    title: '场景类型',
                    dataIndex: 'sceneType',
                    width: 120,
                    render: (text: string) => text ? dict.order_type[text] : '--'
                },
                {
                    title: '申请方',
                    width: 120,
                    dataIndex: 'applicantName',
                },
                {
                    title: '使用数量',
                    width: 120,
                    dataIndex: 'applicationQuantity',
                },
                {
                    title: '使用时间',
                    dataIndex: 'useTime',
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
            list = recordData?.filter((i: any) => (e.model ? i.commodityModel.toLowerCase().includes(e.model.toLowerCase()) : true) && (e.code ? i.commodityCode.includes(e.code) : true) && (e.codes ? i.orderInfoCode.includes(e.codes) : true))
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
                    ref={headFormRef}
                ></HeadForm>
                <Table
                    columns={tabColumnsOne()}
                    dataSource={usageQuerySelect.showQuery ? usageQuerySelect.rowList : recordData}
                    rowKey="id"
                    pagination={false}
                    scroll={{
                        x: 1600,
                        y: window.innerHeight - Number(['approve'].includes(state?.type) ? 262 : 197)
                    }}
                ></Table>
            </div>
        </>
    )
}