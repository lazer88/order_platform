import { ColumnsType, PaginationProps, Table, TableColumnsType, Typography } from '@shared/deps/antd'
import { useSetState } from '@shared/deps/ahooks'
import { useEffect, useState } from '@shared/deps/react'
import { deepCopy } from "@/utils/common"
import modules from '../const.module.scss'
import { tableDataType } from '@/views/approval/finance-price-application/view/interface'
import dayjs from '@shared/deps/dayjs'
import { lodashToFixed } from '@/views/finance/price-apply/components/const'
import { getApprovalAdjustPrice } from '@/api/finance/pre-apply'
import { isNumber } from '@shared/deps/lodash'


export default function Index(props: { type: string, hisPriceId: number }) {

    const { type: adjustType, hisPriceId } = props
    const [tableData, setTableData] = useSetState<tableDataType>({
        data: [],
        loading: false,
        size: 10,
        current: 1,
        total: 0
    })

    const expandedRowRender = (myprops: any) => {
        const columns = tabColumnsExpanded(adjustType)
        return <div className={modules.expandedTable}>
            <Table scroll={{ x: 1300 }} columns={columns} dataSource={myprops?.adjustPriceItemVOList} rowKey={'id'} pagination={false} />
        </div>
    }

    const [expandedRows, setExpandedRows] = useState<number[]>([])

    const handleExpandedRowsChange = (id: number, num: number) => {
        let list: number[] = deepCopy(expandedRows)
        tableData.data?.forEach((item: any) => {
            if (id === item.id) {
                item.expand = num > 0 ? true : false
            }
        })
        if (num > 0) {
            list.push(id)
        } else {
            list = list.filter((i) => i !== id)
        }
        setTableData({
            data: tableData.data
        })
        setExpandedRows(list)
    }

    const getNumVal = (text: number) => {
        if (!isNumber(text) && !text) return '--'
        if (isNumber(text) && text === 0) return '0'
        if (isNumber(text) && text) return lodashToFixed(text)
        return text
    }
    const getInfo = () => {
        setTableData({
            loading: true,
        })
        getApprovalAdjustPrice({ forecastQuotationId: Number(hisPriceId ?? 0) }).then(({ data }) => {
            setTableData({
                data: data?.map((item: { id?: number }, index: number) => {
                    return {
                        ...item,
                        id: item.id ?? index,
                    }
                }),
                loading: false,
            })
            // setAdjustPriceInfo(data)
        }).finally(() => {
            setTableData({
                loading: false,
            })
        })
    }

    const tabColumns = (
        handleExpandedRowsChange: Function
    ) => {
        const columns: ColumnsType<any> = [
            {
                title: '序号',
                dataIndex: 'id',
                fixed: 'left',
                width: 70,
                render: (text: string, record: any, index: number) => <>{index + 1}</>
            },
            {
                title: '操作',
                width: 120,
                fixed: 'left',
                render: (text: string, record: any, index: number) => (
                    <>
                        {
                            record.expand ? (
                                <Typography.Link onClick={() => handleExpandedRowsChange(record.id, -1)}>收起</Typography.Link>
                            ) : (
                                <Typography.Link onClick={() => handleExpandedRowsChange(record.id, 1)}>展开</Typography.Link>
                            )
                        }
                    </>
                )
            },
            {
                title: '节点名称',
                width: 110,
                dataIndex: 'nodeName',
                render: (text: string, record: any) => text ? text : '--'
            },
            {
                title: '调价人',
                width: 100,
                dataIndex: 'adjustByName',
                render: (text: string, record: any) => text ? text : '--'
            },
            {
                title: '调价时间',
                width: 160,
                render: (text: string, record: any) => record.adjustTime ? dayjs(record.adjustTime).format('YYYY-MM-DD HH:mm:ss') : '--'
            },
        ]
        return columns
    }


    const tabColumnsExpanded = (adjustType?: string) => {
        const columns: TableColumnsType<any> = [
            {
                title: '序号',
                dataIndex: 'id',
                fixed: 'left',
                width: 70,
                render: (text: string, record: any, index: number) => <>{index + 1}</>
            },
            {
                title: '商品型号',
                dataIndex: 'commodityModel',
                width: 150,
                render: (text: string) => text ? text : '--'

            },
            {
                title: '商品编号',
                dataIndex: 'commodityCode',
                width: 150,
                render: (text: string) => text ? text : '--'
            },
            {
                title: '生产用编码',
                dataIndex: 'productionCode',
                width: 150,
                render: (text: string) => text ? text : '--'
            },
            {
                title: '申请价格(元)',
                dataIndex: 'applicationUnitPrice',
                width: 150,
                align: 'right',
                render: (text: number) => getNumVal(text)
            },
            {
                title: '调整前单价(元)',
                dataIndex: 'adjustBeforePrice',
                width: 150,
                align: 'right',
                render: (text: number) => getNumVal(text)
            },
            {
                title: '调整后单价(元)',
                dataIndex: 'adjustAfterPrice',
                width: 150,
                align: 'right',
                render: (text: number) => getNumVal(text)
            },
            {
                title: '调整差额(元)(相比申请单价)',
                width: 220,
                dataIndex: 'productionCode',
                align: 'right',
                render: (text: string, record: any) => {
                    const num = Number(record.adjustAfterPrice) - Number(record.applicationUnitPrice)
                    return <span style={{ color: num === 0 ? '#000000' : num > 0 ? '#45AF2E' : '#F03C3C' }}>{num > 0 ? `+${lodashToFixed(num)}` : lodashToFixed(num)}</span>
                }
            },
        ]
        return columns
    }

    useEffect(getInfo, [hisPriceId])

    return <div>
        <Table
            columns={tabColumns(handleExpandedRowsChange)}
            rowKey={record => record.id}
            dataSource={tableData.data}
            loading={tableData.loading}
            scroll={{ x: 1300 }}
            expandable={{
                expandedRowRender,
                showExpandColumn: false,
                expandedRowKeys: expandedRows,
            }}
            pagination={false}
        // pagination={{
        //     showQuickJumper: true,
        //     pageSize: tableData.size,
        //     current: tableData.current,
        //     total: tableData.total,
        //     showTotal: () => `共 ${tableData.total} 条记录`,
        //     pageSizeOptions: [10, 20, 30, 50, 100],
        //     onChange: onPaginationChange
        // }}
        />
    </div>
}