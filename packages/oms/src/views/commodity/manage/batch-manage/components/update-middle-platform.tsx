import HeaderForm from '@/components/header-form'
import { useEffect, useImperativeHandle, useMemo, useState } from '@shared/deps/react'
import { useResetState, useMount, useUnmount, useLocalStorageState } from '@shared/deps/ahooks'
import { useBoolean } from '@/hooks'
import { Table, Modal, Button, Space, Badge, Typography } from '@shared/deps/antd'
import type { ColumnsType } from '@shared/deps/antd'
import { getDictInfo, showStringByLength } from '@/utils/common'
import useConfirmModal from '@/hooks/use-confirm-modal'

type IProps = {
    tableData: any
}
interface Param {
    size: number
    page: number
    categoryIdList?: number[][]
    time?: string[]
    model?: string
    processedTimeFrom?: number
    processedTimeTo?: number
}
interface Item {
    category?: number
    code: string
    id: number
    model: string
}

const UpdateMiddlePlatform: React.FC<IProps> = ({ tableData }) => {
    
    const columns: ColumnsType<Item> = [
        {
            title: '序号',
            dataIndex: 'id',
            width: 60,
            align: 'center',
            render: (text: string, record: any, index: number) => {
                return index + 1
            }
        },
        {
            title: '类目',
            width: 490,
            dataIndex: 'categoryPathName',
        },
        {
            title:'型号',
            width: 280,
            dataIndex: 'commodityModel',
        },
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            render: (text: string, record: any) => showStringByLength(text, 12)
        },
    ]


    
    return (
        <div
        >
            <Table
                scroll={{ x: 1250 ,y:800}}
                columns={columns}
                rowKey="id"
                virtual
                pagination={false}
                dataSource={tableData}
            />
        </div>
    )
}

export default UpdateMiddlePlatform
