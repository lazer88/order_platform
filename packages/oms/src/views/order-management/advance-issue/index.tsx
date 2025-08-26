import React, { useMemo, useRef, useState } from '@shared/deps/react'
import TableRender, { TableRefProps } from '@/components/table-render'
import { properties, columns, pagination } from './config'
import { Item } from './interface'
import { getAdvanceIssuePage } from '@/api/order-management/advance-issue'
import { Button, Space, TableRowSelection } from '@shared/deps/antd'

const Index: React.FC = () => {
    const form = useRef<TableRefProps>(null)
    const [tableSelectedRowKeys, setTableSelectedRowKeys] = useState<React.Key[]>([])
    const [tableSelectedRows, setTableSelectedRows] = useState<Item[]>([])
    const onRequest = (values: Partial<{ issueTime?: number[], planItemCreatedTime?: number[] }>) => {
        return new Promise<{ records: Partial<Item>[]; total: number }>((resolve, reject) => {
            console.log(values);

            const { issueTime, planItemCreatedTime, ...rest } = values
            const [issueTimeStart, issueTimeEnd] = issueTime ?? []
            const [planItemCreatedTimeStart, planItemCreatedTimeEnd] = planItemCreatedTime ?? []
            const params = {
                ...rest,
                issueTimeStart: issueTimeStart ? new Date(issueTimeStart) : null,
                issueTimeEnd: issueTimeEnd ? new Date(issueTimeEnd) : null,
                planItemCreatedTimeStart: planItemCreatedTimeStart ? new Date(planItemCreatedTimeStart) : null,
                planItemCreatedTimeEnd: planItemCreatedTimeEnd ? new Date(planItemCreatedTimeEnd) : null,
            }
            getAdvanceIssuePage(params)
                .then(({ data }) => {
                    resolve(data)
                })
                .catch(reject)
        })
    }
    const actions = useMemo(() => {
        return [
            ...(tableSelectedRowKeys.length > 0
                ? [
                    {
                        type: 'html',
                        children: (
                            <Space
                            >
                                <Button type="primary">设为提前下达正常发货</Button>
                                <Button type="primary">设为提前下达暂不发货</Button>
                                <Button type="primary">更改提前下达正常发货</Button>
                            </Space>
                        )
                    }
                ]
                : [])
        ]
    }, [tableSelectedRowKeys])

    const rowSelection: TableRowSelection<Item> = {
        columnWidth: 48,
        selectedRowKeys: tableSelectedRowKeys,
        type: 'checkbox' as 'checkbox',
        onChange: (selectedRowKeys: React.Key[], selectedRows: Item[]) => {
            console.log(selectedRowKeys, selectedRows);

            setTableSelectedRowKeys(selectedRowKeys)
            setTableSelectedRows(selectedRows)
            console.log('tableSelect', selectedRowKeys, selectedRows)
        },
    }
    return (
        <TableRender rowKey={record => record?.orderDeliveryInfoId} actions={actions} rowSelection={rowSelection} ref={form} query={{ properties }} columns={columns} scroll={{ x: 2500 }} onRequest={onRequest} />
    )
}

export default Index
