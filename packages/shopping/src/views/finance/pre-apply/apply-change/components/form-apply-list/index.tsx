import { Tabs, Form, Button, Space, Table, message, Dropdown } from '@shared/deps/antd'
import type { FormInstance as AntdFormInstance } from '@shared/deps/antd'
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo, useCallback } from 'react'
import { commodityListColumns, commodityListColumnsForApprove, getProperties, getApproveDataAndTotal, notShowDelKeyMap } from './const'
import TableConfig from '@/components/table-config'
import { TableRefProps } from '@/components/table-render'
import HeaderForm from '@/components/header-form'
import { FormInstance as FormRenderInstance } from '@/components/form-render'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import ChooseCommodity from '../../../create/components/choose-commodity'
import { useLocation } from 'react-router-dom'
import Template from '@/components/template'
import { ApplyChangeType } from '../../const'
import columnRender from '@/views/finance/price-apply/components/column-render'
import useConfirmModal from '@/hooks/use-confirm-modal'
import AdjustPriceRecord from '../adjust-price-record'
import { getPreMenuBtnList, menuBtnFillType, menuBtnType } from '../../../approval/config'
import { ModalData } from '@/views/finance/price-apply/components/interface'
import OperateModal from '../../../components/operate-modal'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'
import { ModalTypeEnum } from '../../../components/const'
import { excelRoundType } from '../../../components/interface'
import { getAdjustRowPrice, lodashToFixed, tabColumnsResultToShoose } from '@/views/finance/price-apply/components/const'
import { IForecastQuotationChangeApplyItemVO } from '@/interface/finance/apply-change-approve'
import PreApplyListUploadModal from '../../../components/pre-apply-import-modal'
import { getPriceCatalogForAddChangeApply } from '@/api/finance/apply-change-approve'
import cls from 'classnames'
import Styles from './index.module.scss'
import list from '@oms/views/file-assistant/components/export/list'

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
    const [showUpload, upload] = useBoolean()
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

    const [checkState, setCheckState] = useSetState<{
        open: boolean
        data: Pick<IConsultFobListItem, 'id' | 'consultType'> | undefined
    }>({
        open: false,
        data: undefined
    })

    const [open, setOpen] = useState<{
        type?: string; show: boolean
    }>({ type: '', show: false })
    const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
    const [selectedRowList, setSelectedRowList] = useState<IForecastQuotationChangeApplyItemVO[]>([])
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

    const handleCommodity = useMemoizedFn(async (e: commodityItem[]) => {
        const currentList = form.getFieldValue('priceList') || []
        const res = await getPriceCatalogForAddChangeApply(id!, {
            commodityKeyList: e.map((i) => {
                return {
                    commodityId: i.commodityId,
                    productCodeId: i.productionCodeId
                }
            }),
            commoditySource: open.type === 'consult' ? 2 : 1,
            forecastQuotationId: id,
            operationType: state?.changeType === 'edit' ? 2 : 1,
        })
        const applyListMap = res.data?.reduce<Record<string, any>>((prev, cur) => {
            const key = cur.forecastQuotationPriceListId ?? cur.commodityId
            prev[key!] = {
                ...cur,
                selectedKey: cur.forecastQuotationPriceListId ?? cur.commodityId
            }
            return prev
        }, {})

        const newDataSource = [...currentList, ...e].map((item => {
            // TODO: key检测
            const matchKey = item.forecastQuotationPriceListId ?? item.commodityId
            if (!item.selectedKey) {
                item.selectedKey = item.key ?? item.matchKey
            }
            if (applyListMap[matchKey]) {
                return { ...applyListMap[matchKey] }
            }
            return item
        }))

        form.setFieldValue('priceList', newDataSource)
        setOpen({ show: false })
    })

    const handleBatchDelete = () => {
        const currentList = form.getFieldValue('priceList') || []
        const newDataSource = currentList.filter((item: any) => {
            return !selectedRowKey.includes(item.selectedKey)
        });
        // setDataSource(newDataSource)
        form.setFieldValue('priceList', newDataSource)
        setSelectedRowKey([])
        setSelectedRowList([])
    }

    const handleDelete = useMemoizedFn((index: number) => {
        const currentList = form.getFieldValue('priceList') || []
        const newDataSource = [...currentList]
        const delData = newDataSource.splice(index, 1)
        const filterRowKeys = selectedRowKey.filter((item: React.Key) => item !== delData[0].selectedKey)
        const filterRows = selectedRowList.filter((item: IForecastQuotationChangeApplyItemVO) => item.selectedKey !== delData[0].selectedKey)
        form.setFieldValue('priceList', newDataSource)
        setSelectedRowKey(filterRowKeys)
        setSelectedRowList(filterRows)
    })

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
        setSelectedRowList([])
    })

    const onReset = useMemoizedFn(() => {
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
        {
            text: '导入预报清单',
            onClick: () => {
                upload.setTrue()

            }
        },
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
                            let editTable = true
                            if (record.indexToRender === '合计') {
                                editTable = false
                            }
                            if (record.changeType === 3 && notShowDelKeyMap[dataIndex]) {
                                editTable = false
                            }
                            return {
                                index,
                                dataIndex,
                                editTable,
                                record,
                                detail,
                                dict,
                                disabled: record.changeType === 3,
                                namePath: 'priceList'
                            }
                        }
                    }
                }
                return item
            })
            return newColumns
        }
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
                        <Form.List rules={[
                            {
                                validator: async (_, names) => {
                                    if (!names || names.length < 1) {
                                        return Promise.reject(new Error('至少需要有一条商品数据'));
                                    }
                                },
                            },
                        ]} name="priceList">
                            {(fields, { add, remove }, { errors }) => {
                                return <div>
                                    <TableConfig
                                        ref={tableRef}
                                        columns={columns}
                                        dataSource={dataSource}
                                        rowKey={'selectedKey'}
                                        virtual={dataSource?.length > 20}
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
                                    <Form.ErrorList
                                        className={cls(Styles['form-error-list'], 'mt-8')} errors={errors} />
                                </div>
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
                            disabledLine={true}
                        />}
                    {ModalDOM}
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
        const newList = applyList?.map((i: IForecastQuotationChangeApplyItemVO) => {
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

    const handleUploadSuccess = useMemoizedFn((data: any) => {
        const mapData: Record<string, any> = {}
        const lists = data?.map((i: any, index: number) => {
            const data = {
                ...i,
                selectedKey: `${i.commodityId} + ${i.productionCodeId}`,
            }
            // 有forecastQuotationPriceListId则是预报单商品
            if (i.forecastQuotationPriceListId) {
                mapData[i.forecastQuotationPriceListId] = data
            }
            return data
        })
        // 查找已使用数量的数据并且导入名单里面没有的 塞入list里面
        const currentList = form.getFieldValue('priceList') || []
        currentList.forEach((i: any) => {
            if (i.alreadyUsedQuantity > 0 && !mapData[i.forecastQuotationPriceListId]) {
                lists.push({
                    ...i
                })
            }
        })
        // 需要执行两次，第一次会执行不成功
        form.setFieldsValue({
            priceList: lists
        })
        form.setFieldsValue({
            priceList: lists
        })

        upload.setFalse()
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
            {/* 咨询单详情弹窗 */}
            <CheckDrawer
                onClose={() =>
                    setCheckState({
                        open: false,
                        data: undefined
                    })
                }
                data={checkState.data}
                open={checkState.open}
            />
            <PreApplyListUploadModal
                visible={showUpload}
                hasTip={true}
                onClose={() => upload.setFalse()}
                stepsTitle={['上传文件', '导入文件']}
                title={'导入预报清单'}
                id={id}
                operationType={state?.changeType === 'edit' ? 2 : 1}
                uploadConfig={{
                    accept: '.xlsx', // 文件类型
                    postName: 'file', // 属性值
                    max: 1,
                    maxFileSize: 1024 * 1024,
                    sceneType: sceneType ?? detail?.sceneType,
                    detail: detail,
                    productLineValue: productLineValue
                }}
                confirmUpload={() => {
                    console.log('下载上传模版')
                }} // 上传模板
                onSuccess={handleUploadSuccess} // 成功
                dict={dict}
            />
        </div>
    )
})

export default FormApplyList
