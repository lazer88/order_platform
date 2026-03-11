import { Tabs, Form, Button, Space, Table, message, Dropdown } from '@shared/deps/antd'
import type { FormInstance as AntdFormInstance } from '@shared/deps/antd'
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo } from 'react'
import { commodityListColumnsForApprove, getProperties, getApproveDataAndTotal, notShowDelKeyMap, getPreMenuBtnList, menuBtnFillType, menuBtnType, renderSelectKey } from './const'
import { useNavigate } from 'react-router-dom'
import TableConfig from '@/components/table-config'
import { TableRefProps } from '@/components/table-render'
import HeaderForm from '@/components/header-form'
import { FormInstance as FormRenderInstance } from '@/components/form-render'
import { useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import columnRender from '@/views/finance/price-apply/components/column-render'
import useConfirmModal from '@/hooks/use-confirm-modal'
import AdjustPriceRecord from '../adjust-price-record'
import { ModalData } from '@/views/finance/price-apply/components/interface'
import OperateModal from '../operate-modal'
import { IConsultFobListItem } from '@/interface/consult-order'
import { ModalTypeEnum } from '../../const'
import { excelRoundType } from '../../interface'
import { getAdjustRowPrice } from '@/views/finance/price-apply/components/const'
import { IForecastQuotationChangeApplyItemVO } from '@/interface/finance/apply-change-approve'
import cls from 'classnames'
import Styles from './index.module.scss'
import { tabColumnsResultToShoose } from '@shared/src/views/price-apply/config'
import { disabledUsedQuantityKeys } from './config'
import Template from '@/components/template'

interface FormApplyListProps {
    form: AntdFormInstance
    dict?: any
    projectId?: number
    productLineValue?: any
    hasExecutorUnitPrice?: boolean
    sceneType?: number
    todoTask?: any
    detail?: any
    id?: number
    isAdmin?: boolean
    isApprovalPass?: boolean
}

const FormApplyList = forwardRef<TableRefProps, FormApplyListProps>(({
    form,
    dict,
    productLineValue,
    hasExecutorUnitPrice,
    sceneType,
    todoTask,
    detail,
    id,
    isAdmin,
    isApprovalPass
}, ref) => {
    // const [dataSource, setDataSource] = useState<any[]>([]) // Removed dataSource state
    const [filterParams, setFilterParams] = useState<any>({})
    const navigate: any = useNavigate()
    const applyList = Form.useWatch('priceList', form) || []
    const dataSource = useMemo(() => {
        let list = applyList.map((item: any, index: number) => ({ ...item, key: index }))
        if (filterParams.commodityModel) {
            list = list.filter((item: any) => item.commodityModel?.includes(filterParams.commodityModel))
        }
        if (filterParams.commodityCode) {
            list = list.filter((item: any) => item.commodityCode?.includes(filterParams.commodityCode))
        }
        return getApproveDataAndTotal(list, todoTask)
    }, [applyList, filterParams, todoTask])

    const { menuBtnList, menuBtnFillList } = getPreMenuBtnList(detail?.sceneType, todoTask ?? {}, detail?.nature ?? 0)

    // 询价单号跳转
    const toNavigate = useMemoizedFn((val) => {
        if (!isAdmin) {
            if (val.type === 5) {
                navigate('/consult/consult-price/device/view', {
                    state: {
                        id: val.id,
                        status: 90,
                        type: 'inquiry',
                        tabName: 'device',
                    }
                })
            } else {
                navigate('/consult/consult-second-order', {
                    state: {
                        id: val.id,
                        sysCRM: true,
                    }
                })
            }
        } else {
            if (val.type === 5) {
                navigate('/admin/consult/consult-price/device/view', {
                    state: {
                        id: val.id,
                        status: 90,
                        type: 'inquiry',
                        tabName: 'device',
                    }
                })
            } else {
                navigate('/admin/consult/erlei-order', {
                    state: {
                        id: val.id,
                        sysCRM: true,
                    }
                })
            }
        }

    })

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

    const onSearch = useMemoizedFn((params) => {
        setFilterParams(params)
        setSelectedRowKey([])
        setSelectedRowList([])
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
            approvalPass: isApprovalPass,
            toNavigate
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
                        let disabled = record.changeType === 3
                        if (record.alreadyUsedQuantity > 0 && disabledUsedQuantityKeys[dataIndex]) {
                            disabled = true
                        }
                        return {
                            index,
                            dataIndex,
                            editTable,
                            record,
                            detail,
                            dict,
                            disabled,
                            namePath: 'priceList'
                        }
                    }
                }
            }
            return item
        })
        return newColumns
    }, [hasExecutorUnitPrice, sceneType, todoTask, isApprovalPass])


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
                    <Template open={todoTask?.editableFieldTags?.includes('adjustPrice') || todoTask?.editableFieldTags?.includes('declarationType') ||
                        todoTask?.editableFieldTags?.includes('resourceCategory')}>
                        <div style={{ marginBottom: 16 }}>
                            <Space size={16}>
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
                            </Space>
                        </div>
                    </Template>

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
                                        rowSelection={todoTask?.taskId && (todoTask?.editableFieldTags?.includes('adjustPrice') ||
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
                                        scroll={{
                                            x: sceneType == 1 ? 3400 : 2500,
                                            y: 500
                                        }}
                                    />
                                    <Form.ErrorList
                                        className={cls(Styles['form-error-list'], 'mt-8')} errors={errors} />
                                </div>
                            }}
                        </Form.List>
                    </Form>
                    {ModalDOM}
                </div>
            )
        },
        todoTask?.visibleFieldTags?.includes('adjustRecord') && { //调价记录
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
            if (selectedRowKey.includes(renderSelectKey(i))) {
                if (type === 'default-standard' && !i.standardPrice) {
                    errorList.push({ ...i, failReason: '商品没有基准价' })
                    return i
                } else {
                    // 已使用数量不能调价
                    if (!['declarationType', 'resourceCategory'].includes(type) && i?.alreadyUsedQuantity && i?.alreadyUsedQuantity > 0) {
                        return i
                    }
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
