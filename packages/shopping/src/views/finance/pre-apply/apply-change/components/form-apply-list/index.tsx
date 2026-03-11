import { Tabs, Form, Button, Space, Table } from '@shared/deps/antd'
import type { FormInstance as AntdFormInstance } from '@shared/deps/antd'
import React, { useState, forwardRef, useImperativeHandle, useRef, useMemo, useCallback } from 'react'
import { commodityListColumns, getProperties } from './const'
import TableConfig from '@/components/table-config'
import { TableRefProps } from '@/components/table-render'
import HeaderForm from '@/components/header-form'
import { FormInstance as FormRenderInstance } from '@/components/form-render'
import { useBoolean, useMemoizedFn, useSetState } from '@shared/deps/ahooks'
import ChooseCommodity from '../../../create/components/choose-commodity'
import { useLocation } from 'react-router-dom'
import { ApplyChangeType, renderSelectKey } from '../../const'
import useConfirmModal from '@/hooks/use-confirm-modal'
import { ModalData } from '@/views/finance/price-apply/components/interface'
import OperateModal from '../../../components/operate-modal'
import CheckDrawer from '@/views/consult/consult-order/delivery/order-delivery/components/check-drawer'
import { IConsultFobListItem } from '@/interface/consult-order'
import { ModalTypeEnum } from '../../../components/const'
import { excelRoundType } from '../../../components/interface'
import { getAdjustRowPrice } from '@/views/finance/price-apply/components/const'
import { IForecastQuotationChangeApplyItemVO } from '@/interface/finance/apply-change-approve'
import PreApplyListUploadModal from '../../../components/pre-apply-import-modal'
import { getPriceCatalogForAddChangeApply } from '@/api/finance/apply-change-approve'
import cls from 'classnames'
import Styles from './index.module.scss'
import { tabColumnsResultToShoose } from '@shared/src/views/price-apply/config'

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
        return list
    }, [applyList, filterParams, type])
    const [showUpload, upload] = useBoolean()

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
        const commoditySource = open.type === 'consult' ? 2 : 1
        const res = await getPriceCatalogForAddChangeApply(id!, {
            commodityKeyList: e.map((i) => {
                return {
                    commodityId: i.commodityId,
                    productCodeId: i.productionCodeId
                }
            }),
            commoditySource: commoditySource,
            forecastQuotationId: id,
            operationType: state?.changeType === 'edit' ? 2 : 1,
        })

        // 需要排除本次添加的commoditySource不一致的商品，再去比较key是否一样
        const applyListMap = res.data?.reduce<Record<string, any>>((prev, cur) => {
            const key = renderSelectKey(cur)
            prev[key!] = {
                ...cur,
                selectedKey: key
            }
            return prev
        }, {})

        const newDataSource = [...currentList, ...e].map((item => {
            const matchKey = renderSelectKey(item)
            if (!item.selectedKey) {
                item.selectedKey = matchKey
            }
            if (applyListMap[matchKey]) {
                return { ...applyListMap[matchKey] }
            }
            return item
        }))
        form.setFieldValue('priceList', newDataSource)
        setOpen({ show: false })
    })

    const delCommodityComfirm = useMemoizedFn((nextFn, isBatch?: boolean) => {
        modal.open({
            title: isBatch ? '批量-删除确认' : '删除确认',
            description: '删除商品',
            content: '删除后，数据不可恢复，',
            warningMsg: '请确认，是否继续？',
            num: isBatch ? selectedRowKey?.length : undefined,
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
                    type: 'default',
                    danger: true,
                    onClick: () => { nextFn?.(); modal.close() },
                    btnText: '删除'
                }]
        })
    })

    const handleBatchDelete = () => {
        const next = () => {
            const currentList = form.getFieldValue('priceList') || []
            const newDataSource = currentList.filter((item: any) => {
                return !selectedRowKey.includes(item.selectedKey)
            });
            // setDataSource(newDataSource)
            form.setFieldValue('priceList', newDataSource)
            setSelectedRowKey([])
            setSelectedRowList([])
        }
        delCommodityComfirm(next, true)
    }

    const handleDelete = useMemoizedFn((index: number) => {
        const next = () => {
            const currentList = form.getFieldValue('priceList') || []
            const newDataSource = [...currentList]
            const delData = newDataSource.splice(index, 1)
            const filterRowKeys = selectedRowKey.filter((item: React.Key) => item !== delData[0].selectedKey)
            const filterRows = selectedRowList.filter((item: IForecastQuotationChangeApplyItemVO) => item.selectedKey !== delData[0].selectedKey)
            form.setFieldValue('priceList', newDataSource)
            setSelectedRowKey(filterRowKeys)
            setSelectedRowList(filterRows)
        }
        delCommodityComfirm(next)
    })

    const summaryColumns = [
        'originApprovedQuantity',
        'alreadyUsedQuantity',
        'originApprovedUnitPriceTotal',
        'originExecutorUnitPriceTotal',
        'originContractUnitPriceTotal',
        'applicationQuantity',
        'applyTotalAmount',
        'executorTotalAmount',
        'contractTotalAmount'
    ]

    const summaryData = useMemo(() => {
        const sums: Record<string, number | null> = {};
        summaryColumns.forEach(col => sums[col] = null);

        if (dataSource && dataSource.length > 0) {
            dataSource.forEach((item: any) => {
                const getVal = (key: string) => {
                    const v = parseFloat(item[key]);
                    return isNaN(v) ? 0 : v;
                }

                const updateSum = (col: string, val: number) => {
                    if (sums[col] === null) sums[col] = 0;
                    sums[col] = (sums[col] || 0) + val;
                }

                const originQty = getVal('originApprovedQuantity');
                const appQty = getVal('applicationQuantity');

                // originApprovedQuantity
                if (item.originApprovedQuantity != null && item.originApprovedQuantity !== '') {
                    updateSum('originApprovedQuantity', originQty);
                }
                // alreadyUsedQuantity
                if (item.alreadyUsedQuantity != null && item.alreadyUsedQuantity !== '') {
                    updateSum('alreadyUsedQuantity', getVal('alreadyUsedQuantity'));
                }
                // applicationQuantity
                if (item.applicationQuantity != null && item.applicationQuantity !== '') {
                    updateSum('applicationQuantity', appQty);
                }

                // originApprovedUnitPriceTotal
                if (item.originApprovedQuantity && item.originApprovedUnitPrice) {
                    updateSum('originApprovedUnitPriceTotal', originQty * getVal('originApprovedUnitPrice'));
                }
                // originExecutorUnitPriceTotal
                if (item.originApprovedQuantity && item.originExecutorUnitPrice) {
                    updateSum('originExecutorUnitPriceTotal', originQty * getVal('originExecutorUnitPrice'));
                }
                // originContractUnitPriceTotal
                if (item.originApprovedQuantity && item.originContractUnitPrice) {
                    updateSum('originContractUnitPriceTotal', originQty * getVal('originContractUnitPrice'));
                }

                // applyTotalAmount
                if (item.applicationQuantity && item.applicationUnitPrice) {
                    updateSum('applyTotalAmount', appQty * getVal('applicationUnitPrice'));
                }
                // executorTotalAmount
                if (item.applicationQuantity && item.executorUnitPrice) {
                    updateSum('executorTotalAmount', appQty * getVal('executorUnitPrice'));
                }
                // contractTotalAmount
                if (item.applicationQuantity && item.contractUnitPrice) {
                    updateSum('contractTotalAmount', appQty * getVal('contractUnitPrice'));
                }
            });
        }
        return sums;
    }, [dataSource]);

    const SummaryRow = useMemoizedFn((_pageData?: any[], currentColumns?: any[]) => {
        const cols = currentColumns && currentColumns.length > 0 ? currentColumns : commodityListColumns({ delFn: () => { }, sceneType, hasExecutorUnitPrice, fieldName: 'priceList' });
        const operateIndex = cols.findIndex((c: any) => c.dataIndex === 'operate');

        // 默认统计渲染
        return (
            <Table.Summary fixed>
                <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 'bold' }}>
                    <Table.Summary.Cell index={0} />
                    {cols.map((col: any, index: number) => {
                        const visualIndex = index + 1;

                        if (operateIndex !== -1) {
                            if (index === operateIndex) {
                                return <Table.Summary.Cell key={col.dataIndex || index} index={visualIndex} colSpan={3}>合计</Table.Summary.Cell>;
                            }
                            if (index > operateIndex && index <= operateIndex + 2) {
                                return null;
                            }
                        } else {

                        }

                        if (summaryColumns.includes(col.dataIndex)) {
                            const sum = summaryData[col.dataIndex];
                            const isNull = sum === null || sum === undefined;
                            let val: string | number = '--';
                            if (!isNull) {
                                const isQuantity = ['applicationQuantity', 'originApprovedQuantity', 'alreadyUsedQuantity'].includes(col.dataIndex);
                                val = isQuantity ? sum! : sum!.toFixed(2);
                            }
                            return <Table.Summary.Cell key={col.dataIndex} index={visualIndex}>{val}</Table.Summary.Cell>
                        }
                        return <Table.Summary.Cell key={col.dataIndex || index} index={visualIndex} />
                    })}
                </Table.Summary.Row>
            </Table.Summary>
        );
    });

    const onSearch = useMemoizedFn((params) => {
        setFilterParams(params)
        setSelectedRowKey([])
        setSelectedRowList([])
    })

    const onReset = useMemoizedFn(() => {
        onSearch({})
    })

    const actions = [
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
            onClick: () => { handleBatchDelete() }
        }
    ]

    const columns = useMemo(() => {
        return commodityListColumns({ delFn: handleDelete, hasExecutorUnitPrice, sceneType, fieldName: 'priceList' })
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
                                        rowSelection={{
                                            selectedRowKeys: selectedRowKey,
                                            onChange: (selectedRowKeys: any[]) => {
                                                setSelectedRowKey(selectedRowKeys)
                                            },
                                            getCheckboxProps(record: any) {
                                                return {
                                                    disabled: record.alreadyUsedQuantity > 0
                                                }
                                            },
                                        }}
                                        pagination={false}
                                        summary={SummaryRow as any}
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
                selectedKey: renderSelectKey(i),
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
