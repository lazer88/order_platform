import { Tabs, Form, Button, Space } from '@shared/deps/antd'
import type { FormInstance as AntdFormInstance } from '@shared/deps/antd'
import React, { useState, forwardRef, useImperativeHandle, useRef } from 'react'
import { getColumns, getProperties } from './const'
import TableConfig from '@/components/table-config'
import { TableRefProps } from '@/components/table-render'
import HeaderForm from '@/components/header-form'
import { FormInstance as FormRenderInstance } from '@/components/form-render'
import { useMemoizedFn } from '@shared/deps/ahooks'

interface FormApplyListProps {
    type?: 'add' | 'edit' | 'approve'
    form: AntdFormInstance
}

const FormApplyList = forwardRef<TableRefProps, FormApplyListProps>(({ type = 'add', form }, ref) => {
    const [dataSource, setDataSource] = useState<any[]>([
        {
            key: '1',
            relatedInquiry: 'CE611SKMQKM-G',
            productModel: 'CE611SKMQKM-G',
            productCode: 'KF015W0310',
            specs: '展示名称展示名称',
            productionCode: 'KF015W0310',
            unit: '台'
        },
        {
            key: '2',
            relatedInquiry: 'CT511RJAMJA-G',
            productModel: 'CT511RJAMJA-G',
            productCode: 'KF015W0310',
            specs: '展示名称展示名称...',
            productionCode: 'KF015W0310',
            unit: '台'
        },
    ])

    const searchFormRef = useRef<FormRenderInstance>(null)
    const tableRef = useRef<any>(null)

    useImperativeHandle(ref, () => ({
        refresh: async () => { console.log('refresh') },
        tableInit: async () => { console.log('tableInit') },
        getParams: () => ({}),
        itemsRef: null as any,
        tableRef: tableRef.current,
        total: dataSource.length
    }))

    // const [searchForm] = Form.useForm()

    const handleDelete = useMemoizedFn((record: any) => {
        setDataSource(prev => prev.filter(item => item.key !== record.key))
    })

    const columns = getColumns(handleDelete, type)

    const onSearch = useMemoizedFn((params) => {
        // Mock filtering (actually we should update dataSource based on params if it was real)
        console.log('Search params:', params)
    })

    const onReset = useMemoizedFn(() => {
        searchFormRef.current?.resetFields()
        onSearch({})
    })

    const actions = type !== 'approve' ? [
        {
            text: '选择商品',
            type: 'primary',
            onClick: () => { console.log('选择商品') }
        },
        {
            text: '选择咨询单商品',
            type: 'primary',
            onClick: () => { console.log('选择咨询单商品') }
        },
        {
            text: '导入预报清单',
            onClick: () => { console.log('导入预报清单') }
        },
        {
            text: '批量删除',
            type: 'danger',
            onClick: () => { console.log('批量删除') }
        }
    ] : []

    const items = [
        {
            key: '1',
            label: '预报清单',
            children: (
                <div style={{ padding: '0 16px 16px' }}>
                    <HeaderForm
                        ref={searchFormRef}
                        schema={getProperties() || {}}
                        submit={onSearch}
                        reset={onReset}
                    />
                    <div style={{ marginBottom: 16 }}>
                        <Space>
                            {actions.map((action, index) => (
                                <Button
                                    key={index}
                                    type={action.type as any}
                                    danger={action.type === 'danger'}
                                    onClick={action.onClick}
                                >
                                    {action.text}
                                </Button>
                            ))}
                        </Space>
                    </div>
                    <Form form={form} component={false}>
                        <TableConfig
                            ref={tableRef}
                            columns={columns}
                            dataSource={dataSource}
                            rowSelection={type !== 'approve' ? {
                                type: 'checkbox',
                                onChange: (selectedRowKeys: any[], selectedRows: any[]) => {
                                    console.log(`selectedRowKeys: ${selectedRowKeys}`, 'selectedRows: ', selectedRows);
                                }
                            } : undefined}
                            pagination={false}
                        />
                    </Form>
                    <div style={{ marginTop: 16 }}>合计</div>
                </div>
            )
        }
    ]

    return (
        <div style={{ background: '#fff', marginTop: '16px' }}>
            <Tabs items={items} />
        </div>
    )
})

export default FormApplyList
