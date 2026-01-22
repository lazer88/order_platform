import { Table } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { useState } from '@shared/deps/react'

export interface ExecutionAreaDataItem {
    key: string | number
    location: string
    customerName: string
}

export interface ExecutionAreaProps {
    areaScope?: string
    tableData?: ExecutionAreaDataItem[]
}

const MOCK_DATA: ExecutionAreaDataItem[] = [
    {
        key: '1',
        location: '粤西',
        customerName: '珠海盛世欣兴格力贸易有限公司',
    },
    {
        key: '2',
        location: '河南',
        customerName: '河南格力安装工程有限公司',
    },
    {
        key: '3',
        location: '湖北',
        customerName: '湖北盛世欣兴格力电器销售有限公司',
    },
]

const ExecutionArea = (props: ExecutionAreaProps) => {
    const { areaScope = '限制范围', tableData = MOCK_DATA } = props

    const columns: ColumnsType<ExecutionAreaDataItem> = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            width: 80,
            render: (_: any, __: any, index: number) => index + 1,
        },
        {
            title: '商用区域所在地',
            dataIndex: 'location',
            key: 'location',
        },
        {
            title: '客户名称',
            dataIndex: 'customerName',
            key: 'customerName',
        },
    ]

    return (
        <div style={{ padding: '16px', backgroundColor: '#fff' }}>
            <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', fontSize: '14px' }}>
                <span style={{ fontWeight: 500, marginRight: '8px', color: '#333' }}>区域范围:</span>
                <span style={{ color: '#666' }}>{areaScope}</span>
            </div>
            <Table
                columns={columns}
                dataSource={tableData}
                pagination={false}
                bordered={false}
            />
        </div>
    )
}

export default ExecutionArea
