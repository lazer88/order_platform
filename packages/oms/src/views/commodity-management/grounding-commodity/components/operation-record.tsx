import React, { useState, useEffect } from '@shared/deps/react'
import {
    Table,
    Button
} from '@shared/deps/antd'
import Drawer from '@/components/drawer'
import dayjs from '@shared/deps/dayjs'
import { getOperationRecords } from '@/api/commodity-management'

interface Item {
    message?: string
    min?: number
    max: string
    id: number
    commId: number
}
interface props {
    id?: number | React.Key[]
    open?: any
    commId?: number
    close: () => void
}
interface EditableCellProps extends React.HTMLAttributes<HTMLElement> {
    editing: boolean
    dataIndex: string
    record: Item
    index: number
    options: { label: string; value: string }[]
    children: React.ReactNode
}

// interface
export default function Index(props: props) {
    const { id, open, close } = props
    const [tableData, setTableData] = useState([])
    
    useEffect(() => {
        if (id) {
            getOperationRecords({businessId: id}).then(res => {
                console.log(res)
                setTableData(res.data.records)
            })
        }
    }, [id])

    const columns = [{
        title: '操作时间',
        dataIndex: 'operationTime',
        key: 'name',
        render: (text: number, record: Item, index: number) => {
            return (
                <div>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss'): '--'}</div>
            )
        }
    }, {
        title: '操作人',
        dataIndex: 'operationAccount',
        render: (text: string, record: Item, index: number) => {
            return (
                <div>{text}</div>
            )
        }
    }, {
        title: '操作',
        dataIndex: 'operationAction',
        }, {
        title: '说明',
        dataIndex: 'remark',
    }]
    return (
        <>
            <Drawer
                title='操作记录'
                open={open}
                onClose={close}
                width={600}
                footer={
                    <div className="footer-node">
                        <Button type='default' onClick={close}>关闭</Button>
                    </div>}
            >
                <Table
                    columns={columns}
                    rowKey="id"
                    dataSource={tableData}
                    pagination={false}
                />
            </Drawer>
        </>
    )
}
