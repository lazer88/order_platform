import { Button } from '@shared/deps/antd'
import React from 'react'
import { Schema } from '@/components/form-render'

export const getProperties = (): Schema['properties'] => ({
    productModel: {
        title: '商品型号',
        type: 'string',
        widget: 'input',
        span: 6,
        props: {
            placeholder: '请输入商品型号'
        }
    },
    productCode: {
        title: '商品编码',
        type: 'string',
        widget: 'input',
        span: 6,
        props: {
            placeholder: '请输入商品编码'
        }
    }
})

export const getColumns = (handleDelete: (record: any) => void, type: string) => {
    const columns = [
        {
            title: '序号',
            dataIndex: 'index',
            key: 'index',
            render: (_: any, __: any, index: number) => index + 1
        },
        {
            title: '操作',
            dataIndex: 'operation',
            key: 'operation',
            render: (_: any, record: any) => (
                <Button type="link" danger onClick={() => handleDelete(record)}>删除</Button>
            )
        },
        {
            title: '关联咨询单',
            dataIndex: 'relatedInquiry',
            key: 'relatedInquiry',
        },
        {
            title: '商品型号',
            dataIndex: 'productModel',
            key: 'productModel',
        },
        {
            title: '商品编码',
            dataIndex: 'productCode',
            key: 'productCode',
        },
        {
            title: '规格',
            dataIndex: 'specs',
            key: 'specs',
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            key: 'productionCode',
        },
        {
            title: '单位',
            dataIndex: 'unit',
            key: 'unit',
        }
    ]

    if (type === 'approve') {
        return columns.filter(col => col.key !== 'operation')
    }
    return columns
}
