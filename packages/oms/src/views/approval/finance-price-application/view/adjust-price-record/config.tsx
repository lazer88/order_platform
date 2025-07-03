import { Space, TableColumnsType, Typography } from '@shared/deps/antd';
import dayjs from '@shared/deps/dayjs'
import { ColumnsType } from "@shared/deps/antd";
import { lodashToFixed } from "@/views/finance/price-apply/components/const";

export const tabColumns = (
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

export const tabColumnsExpanded = (adjustType: number) => {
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
        ...(
            adjustType === 1 ?
                [{
                    title: '申请价格(元)',
                    dataIndex: 'applicationUnitPrice',
                    width: 150,
                }] :
                [{
                    title: '初始采购价(元)',
                    dataIndex: 'initialPurchasePrice',
                    width: 150,
                }]
        ),
        {
            title: '调整前单价(元)',
            dataIndex: 'adjustBeforePrice',
            width: 150,
        },
        {
            title: '调整后单价(元)',
            dataIndex: 'adjustAfterPrice',
            width: 150,
        },
        ...(adjustType === 1 ?
            [{
                title: '调整差额(元)(相比申请单价)',
                width: 220,
                dataIndex: 'productionCode',
                render: (text: string, record: any) => {
                    const num = Number(record.adjustAfterPrice) - Number(record.applicationUnitPrice)
                    return <span style={{ color: num === 0 ? '#000000' : num > 0 ? '#45AF2E' : '#F03C3C' }}>{num > 0 ? `+${lodashToFixed(num)}` : lodashToFixed(num)}</span>
                }
            }] :
            [{
                title: '调整差额(元)(相比初始采购价)',
                width: 240,
                dataIndex: 'productionCode',
                render: (text: string, record: any) => {
                    const num = Number(record.adjustAfterPrice) - Number(record.initialPurchasePrice)
                    return <span style={{ color: num === 0 ? '#000000' : num > 0 ? '#45AF2E' : '#F03C3C' }}>{num > 0 ? `+${lodashToFixed(num)}` : lodashToFixed(num)}</span>
                }
            }]),
    ]
    return columns
}