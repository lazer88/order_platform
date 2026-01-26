import { Tabs, Form, Button, Space, Table, message, Dropdown } from '@shared/deps/antd'
import type { FormInstance as AntdFormInstance } from '@shared/deps/antd'
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo, useCallback } from 'react'
import { commodityListColumns, commodityListColumnsForApprove, getProperties, getApproveDataAndTotal, notShowDelKeyMap, tabColumnsResultToShoose } from './const'
import TableConfig from '@/components/table-config'
import { TableRefProps } from '@/components/table-render'
import HeaderForm from '@/components/header-form'
import { FormInstance as FormRenderInstance } from '@/components/form-render'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import { useLocation } from 'react-router-dom'
import Template from '@/components/template'
import columnRender from '@/views/finance/price-apply/components/column-render'
import AdjustPriceRecord from '../adjust-price-record'
import { excelRoundType, ModalData } from '@/views/finance/price-apply/components/interface'
import OperateModal from '@/views/finance/price-apply/components/operate-modal'
import { getAdjustRowPrice, lodashToFixed, ModalTypeEnum } from '@/views/finance/price-apply/components/const'
import { ApplyChangeType } from '../../const'
import { getPreMenuBtnList, menuBtnFillType, menuBtnType } from '@/views/finance/pre-apply-management/pre-apply/approval/config'

type commodityItem = {
    productLineValue?: number
    applicationQuantity?: string
    applyTotalAmount?: string
    commodityId?: string
    productionCodeId?: string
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
    detail?: any
    id?: number
}

const FormApplyList = forwardRef<TableRefProps, FormApplyListProps>(({
    type,
    form,
    dict,
    projectId,
    productLineValue,
    hasExecutorUnitPrice,
    sceneType,
    todoTask,
    detail,
    id
}, ref) => {
    const { state } = useLocation()
    // const [dataSource, setDataSource] = useState<any[]>([]) // Removed dataSource state
    const [filterParams, setFilterParams] = useState<any>({})
    const applyList = Form.useWatch('priceList', form) || []
    const dataSource = useMemo(() => {
        let list = applyList.map((item: any, index: number) => ({ ...item, key: index }))
        if (filterParams.commodityModel) {
            list = list.filter((item: any) => item.commodityModel?.includes(filterParams.commodityModel))
        }
        if (filterParams.commodityCode) {
            list = list.filter((item: any) => item.commodityCode?.includes(filterParams.commodityCode))
        }
        if (type === ApplyChangeType.Approve) {
            return getApproveDataAndTotal(list)
        }
        return list
    }, [applyList, filterParams, type])
    const { menuBtnList, menuBtnFillList } = getPreMenuBtnList(detail?.sceneType, todoTask ?? {}, detail?.nature ?? 0)

    const [modalData, setModalData] = useSetState<ModalData>({
        visible: false,
        operateType: '',
        commodityId: 0,
        loading: false,
        type: '',
        failData: {
            title: '编辑保存失败',
            msg: '此价格申请单已不存在',
            warningMsg: '保存失败，请检查！'
        }
    })

    const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])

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

    const getModal = useMemoizedFn((num: number, title: string, type: string) => {
        setModalData({
            num,
            visible: true,
            loading: false,
            operateType: ModalTypeEnum.NEW_BATCH_DEL,
            failData: {
                title
            },
            type
        })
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
        setSelectedRowKey([])
    })

    const onReset = useMemoizedFn(() => {
        onSearch({})
    })

    const columns = useMemo(() => {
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
                            let editTable = true
                            if (record.indexToRender === '合计') {
                                editTable = false
                            }
                            if (notShowDelKeyMap[dataIndex]) {
                                editTable = false
                            }
                            return {
                                index,
                                dataIndex,
                                editTable,
                                record,
                                detail,
                                dict,
                                disabled: record.changeType === 3
                            }
                        }
                    }
                }
                return item
            })
            return newColumns
    }, [hasExecutorUnitPrice, sceneType, todoTask])


    const rowSelection: any = {
        selectedRowKeys: selectedRowKey,
        onChange: (selectedRowKeys: React.Key[], selectedRows: []) => {
            setSelectedRowKey(selectedRowKeys)
        },
        getCheckboxProps: (record: any) => ({
            disabled: record.changeType === 3 || record.isSummary
        })
    }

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
                        <Template open={type === ApplyChangeType.Change} fillers={<Space size={16}>
                            {todoTask?.editableFieldTags?.includes('adjustPrice') ? (
                                <Dropdown
                                    arrow
                                    trigger={['hover']}
                                    placement={'bottom'}
                                    menu={{
                                        items: menuBtnList,
                                        onClick: v => {
                                            if (selectedRowKey?.length > 0) {
                                                getModal(
                                                    selectedRowKey.length,
                                                    '调价',
                                                    Object.keys(menuBtnType)[Number(v.key) - 1]
                                                )
                                            } else {
                                                message.error('请选择商品数据')
                                            }
                                        }
                                    }}
                                >
                                    <Button type="primary">批量调价</Button>
                                </Dropdown>
                            ) : null}
                            {todoTask?.editableFieldTags?.includes('declarationType') ||
                                todoTask?.editableFieldTags?.includes('resourceCategory') ? (
                                <Dropdown
                                    arrow
                                    trigger={['hover']}
                                    placement={'bottom'}
                                    menu={{
                                        items: menuBtnFillList,
                                        onClick: v => {
                                            if (selectedRowKey?.length > 0) {
                                                getModal(
                                                    selectedRowKey.length,
                                                    '填写',
                                                    Object.keys(menuBtnFillType)[Number(v.key) - 1]
                                                )
                                            } else {
                                                message.error('请选择商品数据')
                                            }
                                        }
                                    }}
                                >
                                    <Button type="primary">批量填写</Button>
                                </Dropdown>
                            ) : (
                                <></>
                            )}
                        </Space>}>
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
                                    rowKey={(record: any) => record.forecastQuotationPriceListId || record.key}
                                    rowSelection={type !== ApplyChangeType.Approve ? {
                                        selectedRowKeys: selectedRowKey,
                                        onChange: (selectedRowKeys: any[]) => {
                                            setSelectedRowKey(selectedRowKeys)
                                        },
                                        getCheckboxProps(record: any) {
                                            return {
                                                disabled: record.alreadyUsedQuantity > 0
                                            }
                                        },
                                    } : todoTask?.taskId && (todoTask?.editableFieldTags?.includes('adjustPrice') ||
                                        todoTask?.editableFieldTags?.includes('declarationType') ||
                                        todoTask?.editableFieldTags?.includes('resourceCategory'))
                                        ? rowSelection
                                        : undefined}
                                    components={{
                                        body: {
                                            cell: columnRender
                                        }
                                    }}
                                    pagination={false}
                                    summary={type === ApplyChangeType.Change ? SummaryRow : undefined}
                                    scroll={{
                                        x: sceneType == 1 ? 3400 : 2500
                                    }}
                                />
                            }}
                        </Form.List>
                    </Form>
                </div>
            )
        },
        type === ApplyChangeType.Approve && todoTask?.visibleFieldTags?.includes('adjustPriceRecord') && { //调价记录
            key: '2',
            label: '调价记录',
            children: <AdjustPriceRecord id={id} />
        }
    ].filter(Boolean)

    // 操作成功
    const onCloseModal = useMemoizedFn(() => {
        setModalData({ visible: false, operateType: '', loading: false })
    })

    // 批量调整
    const batchDel = useMemoizedFn((val: excelRoundType, title: string, type: string) => {
        setModalData({ loading: true })
        const errorList: any[] = []
        const newList = applyList?.map((i: any) => {
            if (selectedRowKey.includes(i.forecastQuotationPriceListId as any)) {
                if (type === 'default-standard' && !i.standardPrice) {
                    errorList.push({ ...i, failReason: '商品没有基准价' })
                    return i
                } else {
                    const list = getAdjustRowPrice(i as any, type, val, detail?.nature, title)

                    return list
                }
            } else {
                return i
            }
        })
        form?.setFieldsValue({
            priceList: newList
        })
        if (errorList.length > 0) {
            setModalData({
                visible: true,
                operateType: ModalTypeEnum.RESULT,
                loading: false,
                failData: {
                    title: '批量操作结果',
                    Successes: selectedRowKey?.length - errorList.length,
                    Failures: errorList.length ?? 0,
                    tableContent:
                        errorList.length > 0 ? (
                            <Table
                                columns={tabColumnsResultToShoose}
                                dataSource={errorList}
                                rowKey="id"
                                pagination={false}
                            ></Table>
                        ) : (
                            <></>
                        )
                }
            })
        } else {
            setModalData({ visible: false, operateType: '', loading: false })
        }
    })

    return (
        <div style={{ background: '#fff', marginTop: '16px' }}>
            <Tabs items={items} />
            <OperateModal
                {...modalData}
                // delSelect={() => { }}
                // getRemove={() =>{}}
                onClose={onCloseModal}
                batchDel={batchDel}
            />
        </div>
    )
})

export default FormApplyList
