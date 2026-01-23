import { Tabs, Form, Button, Space, Table } from '@shared/deps/antd'
import type { FormInstance as AntdFormInstance } from '@shared/deps/antd'
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo, useCallback } from 'react'
import { commodityListColumns, commodityListColumnsForApprove, getProperties } from './const'
import TableConfig from '@/components/table-config'
import { TableRefProps } from '@/components/table-render'
import HeaderForm from '@/components/header-form'
import { FormInstance as FormRenderInstance } from '@/components/form-render'
import { useMemoizedFn } from '@shared/deps/ahooks'
import ChooseCommodity from '../../../create/components/choose-commodity'
import useConfirmModal from '@/hooks/use-comfirm-modal'
import { useLocation } from 'react-router-dom'
import Template from '@/components/template'
import { ApplyChangeType } from '../../const'

type commodityItem = {
    productLineValue?: number
    applicationQuantity?: string
    applyTotalAmount?: string
    key: string
}

interface FormApplyListProps {
    type?: ApplyChangeType
    form: AntdFormInstance
    dict?: any
    projectId?: number
    productLineValue?: any
    hasExecutorUnitPrice?: boolean
    sceneType?: number
    todoTask?: any
}

const FormApplyList = forwardRef<TableRefProps, FormApplyListProps>(({
    type,
    form,
    dict,
    projectId,
    productLineValue,
    hasExecutorUnitPrice,
    sceneType,
    todoTask
}, ref) => {
    const { state } = useLocation()
    // const [dataSource, setDataSource] = useState<any[]>([]) // Removed dataSource state
    const [filterParams, setFilterParams] = useState<any>({})
    const applyList = Form.useWatch('priceList', form) || []

    const dataSource = useMemo(() => {
        let list = applyList.map((item: any, index: number) => ({ ...item, __index: index }))
        if (filterParams.productModel) {
            list = list.filter((item: any) => item.commodityModel?.includes(filterParams.productModel))
        }
        if (filterParams.productCode) {
            list = list.filter((item: any) => item.commodityCode?.includes(filterParams.productCode))
        }
        return list
    }, [applyList, filterParams])

    const [open, setOpen] = useState<{
        type?: string; show: boolean
    }>({ type: '', show: false })
    const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
    const [modal, ModalDOM] = useConfirmModal()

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

    const handleCommodity = (e: commodityItem[]) => {
        const currentList = form.getFieldValue('priceList') || []
        if (!!productLineValue && e[0].productLineValue !== productLineValue && state?.type != 'edit') {
            modal.open({
                title: '选择确认',
                content: '当前选择商品与已选商品产品线不一致，',
                warningMsg: '将覆盖已选商品，请确认，是否继续？',
                footer: [
                    {
                        key: 'cancel',
                        type: 'default',
                        onClick: () => {
                            modal.close()
                        },
                        btnText: '取消'
                    },
                    {
                        key: 'submit',
                        type: 'primary',
                        onClick: () => {
                            const newDataSource = e
                            // setDataSource(newDataSource)
                            form.setFieldValue('priceList', newDataSource)
                            modal.close()
                            setOpen({ show: false })
                        },
                        btnText: '覆盖'
                    }]
            })
        } else {
            const newDataSource = [...currentList, ...e]
            // setDataSource(newDataSource)
            form.setFieldValue('priceList', newDataSource)
            setOpen({ show: false })
        }
    }

    const handleBatchDelete = () => {
        const currentList = form.getFieldValue('priceList') || []
        const newDataSource = currentList.filter((item: any) => !selectedRowKey.includes(item.key));
        // setDataSource(newDataSource)
        form.setFieldValue('priceList', newDataSource)
        setSelectedRowKey([])
    }

    const handleDelete = useMemoizedFn((index: number) => {
        const currentList = form.getFieldValue('priceList') || []
        const newDataSource = [...currentList]
        newDataSource.splice(index, 1)
        form.setFieldValue('priceList', newDataSource)
    })

    const summaryColumns = ['applicationQuantity', 'applyTotalAmount', 'contractTotalAmount', 'executorTotalAmount', 'standardPrice']

    const summaryData = useMemo(() => {
        const sums: Record<string, number> = {};
        summaryColumns.forEach(col => {
            sums[col] = 0;
            dataSource?.forEach((item: any) => {
                const value = parseFloat(item[col]);
                if (!isNaN(value)) {
                    sums[col] += value;
                }
            });
        });
        return sums;
    }, [dataSource, summaryColumns]);

    const SummaryRow = useCallback(() => {
        // 默认统计渲染
        return (
            <Table.Summary fixed>
                <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 'bold' }}>
                    <Table.Summary.Cell index={1} colSpan={3} >合计</Table.Summary.Cell>
                    {commodityListColumns({ delFn: () => { }, sceneType, hasExecutorUnitPrice, fieldName: 'priceList' }).filter((i, index) => index > 1).map((field: any, index) => {
                        if (summaryColumns.includes(field.dataIndex)) {
                            const sum = summaryData?.[field.dataIndex] || 0;
                            return (
                                <Table.Summary.Cell key={field.dataIndex} index={index - 2}>
                                    <div>
                                        {sum.toFixed(2)}
                                    </div>
                                </Table.Summary.Cell>
                            );
                        }
                        return <Table.Summary.Cell key={field.dataIndex} index={index - 2} ></Table.Summary.Cell>;
                    })}


                </Table.Summary.Row>
            </Table.Summary>
        );
    }, [summaryData]);

    const onSearch = useMemoizedFn((params) => {
        setFilterParams(params)
    })

    const onReset = useMemoizedFn(() => {
        searchFormRef.current?.resetFields()
        onSearch({})
    })

    const actions = type !== 'approve' ? [
        {
            text: '选择商品',
            type: 'primary',
            onClick: () => { setOpen({ show: true, type: '' }) }
        },
        {
            text: '选择咨询单商品',
            type: 'primary',
            disabled: !projectId,
            onClick: () => { setOpen({ show: true, type: 'consult' }) }
        },
        // {
        //     text: '导入预报清单',
        //     onClick: () => { console.log('导入预报清单') }
        // },
        {
            text: '批量删除',
            danger: true,
            // disabled: selectedRowKey.length === 0, // Button disabled style or just hide?
            // commodity-table hides it if length 0.
            // form-apply-list shows it.
            // I'll keep it but maybe only work if selected.
            onClick: () => { handleBatchDelete() }
        }
    ] : []

    const columns = useMemo(() => {
        if (type === ApplyChangeType.Change) {
            return commodityListColumns({ delFn: handleDelete, hasExecutorUnitPrice, sceneType, fieldName: 'priceList' })
        } else {
            const columns = commodityListColumnsForApprove({
                hasExecutorUnitPrice,
                sceneType,
                dict,
                todoTask,
                approvalPass: true
            })
            const newColumns = columns?.map((item: any) => {
                const { editTable, dataIndex, ...restProps } = item
                if (editTable) {
                    return {
                        ...restProps,
                        editTable,
                        dataIndex,
                        onCell: (record: Partial<any>, index: number) => {
                            return {
                                index,
                                dataIndex,
                                editTable,
                                record,
                                detaii: {},
                                dict,
                            }
                        }
                    }
                }
                return item
            })
            return newColumns
        }
    }, [hasExecutorUnitPrice, sceneType])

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
                        <Template open={type === ApplyChangeType.Change}>
                            <Space>
                                {actions.map((action, index) => {
                                    if (action.text === '批量删除' && selectedRowKey.length === 0) return null;
                                    if (action.text === '选择咨询单商品' && sceneType !== 1) return null; // Logic from commodity-table: sceneType == 1 check
                                    return (
                                        <Button
                                            key={index}
                                            type={action.type as any}
                                            danger={action.danger}
                                            disabled={action.disabled}
                                            onClick={action.onClick}
                                        >
                                            {action.text}
                                        </Button>
                                    )
                                })}
                            </Space>
                        </Template>
                    </div>
                    <div className='mb-16'>产品线: {dict?.commodity_product_line_value?.[productLineValue]}</div>
                    <Form form={form} component={false}>
                        <Form.List name="priceList">
                            {() => {
                                return <TableConfig
                                    ref={tableRef}
                                    columns={columns}
                                    dataSource={dataSource}
                                    rowSelection={type !== 'approve' ? {
                                        selectedRowKeys: selectedRowKey,
                                        onChange: (selectedRowKeys: any[]) => {
                                            setSelectedRowKey(selectedRowKeys)
                                        },
                                        getCheckboxProps(record) {
                                            return {
                                                disabled: record.alreadyUsedQuantity > 0
                                            }
                                        },
                                    } : undefined}
                                    pagination={false}
                                    summary={SummaryRow}
                                    scroll={{
                                        x: sceneType == 1 ? 3400 : 2500
                                    }}
                                />
                            }}
                        </Form.List>
                    </Form>
                    {
                        open.show &&
                        <ChooseCommodity
                            open={open}
                            type={open.type}
                            dict={dict}
                            value={dataSource}
                            productLineValue={Number(productLineValue)}
                            onSubmit={handleCommodity}
                            projectId={projectId}
                            close={() => { setOpen({ show: false }) }}
                        />}
                    {ModalDOM}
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
