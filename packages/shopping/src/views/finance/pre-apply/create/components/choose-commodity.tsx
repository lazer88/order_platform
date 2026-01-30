import { getCurrentOrgProductLine, getLineValue, getProductLineDeliveryCategoryTree } from "@/api/finance/price-apply"
import FormRender, { Schema, FormInstance } from '@/components/form-render'
import { deepCopy } from "@/utils/common"
import { lodashToFixed, ModalTypeEnum } from "@/views/finance/price-apply/components/const"
import { MinusSquareOutlined, PlusSquareOutlined } from "@ant-design/icons"
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { Button, Checkbox, CheckboxChangeEvent, Modal, Space, Table, TableColumnsType } from "@shared/deps/antd"
import { useContext, useEffect, useRef, useState, useMemo } from "@shared/deps/react"
import OverLine from "@shared/src/components/overLine"
import { useLocation } from "react-router-dom"
import { MainContext } from '@/components/layouts'
import { getConsultCommodity, getProductLineCategoryTree, mallCommoditySearch } from "@/api/finance/pre-apply"
import { StoreState } from "@/store"
import { useSelector } from "react-redux"

interface commodityType {
    applicationDimension: number
    attribute: number
    businessClassification: number
    categoryId: number
    categoryName: string
    categoryPathName: string
    commodityCode: string
    commodityId: number
    commodityModel: string
    isCustomization: number
    specificationList: specificationListType[]
    standardPrice: string
    key: any
    unit: string
}
interface specificationListType {
    displayName: string
    productionCode: string
    productionCodeId: number
    propertyList: {
        propertyName: string
        propertyValue: string
    }[]
    standardPrice: string
    disabledLine?: boolean
}
export default (({ dict, open, close, onSubmit, productLineValue, projectId, value, type, disabledLine }: any) => {
    const { state } = useLocation()
    const { user } = useSelector((store: StoreState) => store.counter)
    const formRef = useRef<FormInstance>(null)
    const [categoryOptions, setCategoryOptions] = useState()
    const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
    const [expandedRows, setExpandedRows] = useState<number[]>([])
    const [selectedRows, setSelectedRows] = useState<commodityType[]>([])
    const [selectedRowExpendKeys, setSelectedRowExpendKeys] = useState<Record<number, React.Key[]>>({})
    const [selectedRowKeyOptions, setSelectedRowKeyOptions] = useState<Record<number, { indeterminate: boolean, checked: boolean }>>({})
    const [allList, setAllList] = useState<{ [key: string]: any }>({})
    const { scrollSize } = useContext(MainContext)
    const [productTypeList, setProductTypeList] = useState([])

    const expandedRowRender = useMemoizedFn((myprops: commodityType, selectedRows, setSelectedRows) => {
        const columns: TableColumnsType<specificationListType> = [
            {
                title: '商品规格',
                render: (text, record) => {
                    let val = ''

                    record.propertyList?.map((i, index: number) => {
                        val += `${i.propertyName} : ${i.propertyValue}${record.propertyList[index + 1] ? ',' : ''}`
                    })
                    return <div >
                        <div style={{ display: 'inline-block', width: '150px' }}>
                            <OverLine overLine={1}>{record.displayName}</OverLine>
                        </div>
                        <div style={{ display: 'inline-block', width: '150px' }}>
                            <OverLine overLine={1}>{`(${record.productionCode})`}</OverLine>
                        </div>
                        <div style={{ display: 'inline-block', width: 'calc( 100% - 300px)' }}>
                            <OverLine overLine={1}>{val}</OverLine>
                        </div>
                    </div>
                }
            },
        ]
        return <div >
            <Table
                rowSelection={rowSelections(myprops)}
                columns={columns}
                rowKey={'productionCodeId'}
                dataSource={myprops?.specificationList ?? []}
                pagination={false} />
        </div>
    })
    const [tableData, setTableData] = useSetState<{
        data: commodityType[]
        loading: boolean
        total: number
        page: number
        size: number
        param: any
    }>({
        data: [],
        loading: false,
        total: 0,
        page: 1,
        size: 10,
        param: {}
    })

    const rowSelections = useMemoizedFn((myprops: commodityType) => {
        return {
            selectedRowKeys: selectedRowExpendKeys[myprops.commodityId],
            getCheckboxProps: (record: any) => ({
                disabled: disabledIds?.specs?.includes(record.productionCodeId),
            }),
            onChange: (selectedRowKeys: React.Key[], selectedChildRows: any[]) => {
                setSelectedRowExpendKeys({ ...selectedRowExpendKeys, [myprops.commodityId]: selectedRowKeys })
                if (myprops.specificationList.length == selectedChildRows?.length) {
                    // 全选规格
                    setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [myprops.commodityId]: { indeterminate: false, checked: true } })
                    setSelectedRowKey([...selectedRowKey, myprops.commodityId])
                    if (!selectedRows || !selectedRows?.some(i => i.commodityId == myprops.commodityId)) {
                        setSelectedRows([...selectedRows, myprops])
                    }
                } else if (selectedChildRows?.length == 0) {
                    console.log('一个都没选')
                    setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [myprops.commodityId]: { indeterminate: false, checked: false } })
                    setSelectedRowKey(selectedRowKey.filter((i) => i !== myprops.commodityId))
                } else {
                    if (!selectedRows || !selectedRows?.some(i => i.commodityId == myprops.commodityId)) {
                        console.log('----第一次')
                        setSelectedRows([...selectedRows, myprops])
                    } 
                    setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [myprops.commodityId]: { indeterminate: true, checked: false } })
                }
            },
            hideSelectAll: true
        }
    })
    const disabledIds = useMemo(() => {
        const disabledIds: { list: number[]; specs: number[] } = {
            list: [], // 存储 commodityId
            specs: [] // 存储 productionCodeId
        };
        function addToDisabledIds(item: any) {
            if (!item) return;

            // 添加 commodityId 到 list（去重）
            if (item.commodityId && !disabledIds.list.includes(item.commodityId)) {
                disabledIds.list.push(item.consultId?`${item.commodityId}+${item.consultId}`:item.commodityId);
            }

            // 添加 productionCodeId 到 specs（如果存在）
            if (item.productionCodeId && !disabledIds.specs.includes(item.productionCodeId)) {
                disabledIds.specs.push(item.productionCodeId);
            }
        }
        value?.forEach((item: any) => addToDisabledIds(item))
        return disabledIds
    }, [value])

    const handleExpandedRowsChange = useMemoizedFn((id: number, num: number) => {
        let list: number[] = deepCopy(expandedRows)
        tableData.data?.forEach((item: any) => {
            if (id === item.commodityId) {
                item.expand = num > 0 ? true : false
            }
        })
        if (num > 0) {
            list.push(id)
        } else {
            list = list.filter((i) => i !== id)
        }
        setTableData({
            data: tableData.data
        })
        setExpandedRows(list)
    })
    const watch = {
        // '#': (e) => {
        //     console.log(e)
        // },
        productLineValue: (value: number) => {
            if (!value) {
                // setAllList({})
                formRef.current?.setValues({
                    categoryIdList: undefined,
                    commodityModelFuzzy: '',
                    commodityCodeFuzzy: ''
                })
                
            }
            setSelectedRowKey([])
            getPageCommoditiesForUniversal({ productLineValue: value }, 1, 10)
            _getDeliveryCategoryTree(value.toString())
            cleanSelectKey()
        }
    }
    const rowSelection = {
        selectedRowKeys: selectedRowKey,
        preserveSelectedRowKeys: true,
        checkStrictly:false,
        onChange: (selectedRowKeys: React.Key[], newSelectedRows: commodityType[]) => {
            setSelectedRows(Array.from(new Set([...selectedRows,...newSelectedRows])))
            // console.log(selectedRowKeys,selectedRows ,newSelectedRows)
            setSelectedRowKey(selectedRowKeys)
            setSelectedRows(Array.from(new Set([...selectedRows,...newSelectedRows])))
            // setSelectedRows(newSelectedRows)
        },
        getCheckboxProps: (record: commodityType) => ({
            disabled: disabledIds?.list?.includes(record.key),
            indeterminate: selectedRowKeyOptions?.[record.commodityId]?.indeterminate,
            selectedRowKeys: selectedRowKeyOptions?.[record.commodityId]?.checked
        }),
        onSelect: (record: commodityType, selected: boolean) => {
            setSelectedRowKeyOptions({ ...selectedRowKeyOptions, [record.commodityId]: { indeterminate: false, checked: selected } })
            setSelectedRowExpendKeys({ ...selectedRowExpendKeys, [record.commodityId]: selected ? record.specificationList?.map(o => o.productionCodeId) ?? [] : [] })
        },
        onSelectAll: (selected: boolean, selectedRows: commodityType[], changeRows: commodityType[]) => {
            const expendKeyList: any = {}
            changeRows?.forEach((i) => {
                expendKeyList[i.commodityId] = selected ? i.specificationList?.map(o => o.productionCodeId) : []
            })
            // console.log(expendKeyList)
            setSelectedRowExpendKeys({ ...selectedRowExpendKeys, ...expendKeyList })
        }
    }
    const _getDeliveryCategoryTree = useMemoizedFn(async (productType: string) => {
        await getProductLineCategoryTree(productType).then(({ data }) => {
            setCategoryOptions(data)
        })
    })
    const getPageCommoditiesForUniversal = useMemoizedFn((val: any, page: number, size: number) => {
        setTableData({ loading: true })
        const getCategoryIdList = val.categoryIdList?.map((i: number[] | number) => Array.isArray(i) ? i?.[i.length - 1] : i)

        const params = {
            ...val,
            page: page,
            size: size,
            categoryIdList: getCategoryIdList,
            projectId: projectId
        }
        const api = type == 'consult' ?  getConsultCommodity: mallCommoditySearch
        api(params)
            .then(async (res: any) => {
                getCommoditySearch(res.data, params, page, size)
            }).finally(() => setTableData({ loading: false }))
    })
    const getCommoditySearch = useMemoizedFn((data: any, params: any, page: number, size: number) => {
        const list: any = {}
        setTableData({
            loading: false,
            data: data.records.map((o: any) => ({...o,key: o.consultId?`${o.commodityId}+${o.consultId}`: o.commodityId})),
            total: data.total,
            page: page,
            size: size,
            param: params,
        })
        setAllList({
            ...allList,
            ...list
        })
    })
    const cleanSelectKey = () => {
        setSelectedRowKey([])
        setSelectedRows([])
        setSelectedRowExpendKeys({})
        setSelectedRowKeyOptions({})
    }
    const FormFooter = useMemoizedFn(() => (
        <div style={{ width: '100%' }}>
            <Space
                size={16}
                style={{
                    display: 'flex',
                    justifyContent: 'end',
                    alignItems: 'center'
                }}
            >
                <Button
                    type="primary"
                    ghost
                    onClick={() => {
                        formRef.current?.setValues({
                            consultItemCodeFuzzy: undefined,
                            categoryIdList: undefined,
                            commodityModelFuzzy: undefined,
                            commodityCodeFuzzy: undefined
                        })
                        getPageCommoditiesForUniversal(formRef.current?.getValues(), 1, 10)
                        cleanSelectKey()
                    }}
                >
                    重置
                </Button>
                <Button
                    type="primary"
                    onClick={() => {
                        getPageCommoditiesForUniversal(formRef.current?.getValues(), 1, 10)
                        cleanSelectKey()
                    }}
                >
                    查询
                </Button>
            </Space>
        </div>
    ))

    const pageChangeHandler = useMemoizedFn((page: number, pageSize: number) => {
        getPageCommoditiesForUniversal(tableData.param, page, pageSize)
    })
    	const getLineValueToDict = useMemoizedFn((data: any) => {
		const list = dict.map?.commodity_product_line_value.filter((i: { value: string }) =>
			data.includes(Number(i.value))
		)
		setProductTypeList(list)
	})
    const init = useMemoizedFn(() => {
        open && getCurrentOrgProductLine({ orgId: user.currentOrgId ?? 0 }).then(res => {
			getLineValueToDict(res.data.productLineValueList)
            formRef.current?.setValues({
				productLineValue: productLineValue ? productLineValue.toString() : undefined
			})
            if (productLineValue) {
                getPageCommoditiesForUniversal({ productLineValue: productLineValue }, 1, 10)
                _getDeliveryCategoryTree(productLineValue)
            }
        })
    })

    useEffect(init, [open])

    const columns = [
        {
            title: <div style={{ marginLeft: '45px' }}>序号</div>,
            ailgn: 'end',
            width: '100px',
            render: (text: string, record: any, index: number) => <div>
                {/* {record.specificationList?.length > 0 ?
                    record.expand ? (
                        <MinusSquareOutlined style={{ color: '#503FA6' }} onClick={() => handleExpandedRowsChange(record?.commodityId, -1)} />
                    ) : (
                        <PlusSquareOutlined style={{ color: '#503FA6' }} onClick={() => handleExpandedRowsChange(record?.commodityId, 1)} />
                    ) : <span style={{ width: '14px', display: 'inline-block' }}></span>
                } */}
                <span style={{ marginLeft: '40px' }}>{index + 1}</span>
            </div>
        },
        ...type == 'consult' ? [
            {
                title: '咨询单号',
                width: 180,
                dataIndex: 'consultItemCode'
            },
            {
                title: '状态',
                width: 120,
                dataIndex: 'consultStatus',
                render: (_: number) => dict?.consult_order_delivery_status?.[_]
            }
        ]:[
        { title: '商品类目', dataIndex: 'categoryPathName', width: '300px', render: (text: string, record: any) => text ? text : '--' }],
        { title: '商品型号', dataIndex: 'commodityModel', width: '150px', render: (text: string) => text ? text : '--' },
        { title: '商品编码', dataIndex: 'commodityCode', width: '150px', render: (text: string, record: any) => text ? text : '--' },
        {
            title: '是否标品',
            dataIndex: 'attribute',
            width: '100px',
            render: (text: number) => {
                return (
                    <span style={{ color: text == 1 ? '#503FA6' : '#F1761C', fontWeight: 'bold' }}>
                        {dict.commodity_attribute[text] ?? ''}
                    </span>
                )
            }
        }
    ]
    const FormTable = useMemoizedFn(() => (
        <div style={{ width: '100%' }}>
            <Table
                columns={columns}
                dataSource={tableData.data}
                loading={tableData.loading}
                rowKey="key"
                rowSelection={rowSelection}
                expandable={{
                    // childrenColumnName: 'specificationList',
                    // expandedRowKeys: expandedRows,
                    expandedRowRender: expandedRowRender,
                    rowExpandable: (record) => record.specificationList?.length > 0,
                }}
                scroll={{ y: (scrollSize?.height ?? 0) - 448 }}
                pagination={{
                    disabled: tableData.loading,
                    showQuickJumper: true,
                    showSizeChanger: true,
                    pageSize: tableData.size,
                    current: tableData.page,
                    total: tableData.total,
                    showTotal: () => `共 ${tableData.total} 条记录`,
                    pageSizeOptions: [10, 20, 30, 50, 100],
                    // onShowSizeChange: sizeChangeHandle,
                    onChange: pageChangeHandler
                }}
            ></Table>
        </div>
    ))
    const formList: Schema = {
        type: 'object',
        column: 4,
        labelWidth: 80,
        displayType: 'row',
        properties: {
            title_one: {
                type: 'string',
                cellSpan: 4,
                widget: 'titleBar',
                props: {
                    label: '选择产品线'
                }
            },
            productLineValue: {
                type: 'number',
                title: '产品线',
                widget: 'select',
                placeholder: '请选择产品线',
                default:2,
                required: true,
                props: {
                    options: productTypeList,
                    disabled: state?.type === 'edit' || disabledLine,
                }
            },
            title_two: {
                type: 'string',
                cellSpan: 4,
                hidden: '{{!formData.productLineValue}}',
                widget: 'titleBar',
                props: {
                    label: '选择商品'
                }
            },
            ...type == 'consult' ? {
                consultItemCodeFuzzy: {
                    type: 'string',
                    title: '咨询单号',
                    hidden: '{{!formData.productLineValue}}',
                    widget: 'input',
                    placeholder: '请输入咨询单号',
                    props: {
                        maxLength: 100
                    }
                }
            }: {
            categoryIdList: {
                type: 'array',
                title: '商品类目',
                placeholder: '请选择商品类目',
                widget: 'cascader',
                cellSpan: 2,
                hidden: '{{!formData.productLineValue}}',
                labelWidth: '80px',
                props: {
                    style: {
                        width: '475px'
                    },
                    allowClear: true,
                    multiple: true,
                    fieldNames: {
                        label: 'name',
                        value: 'id',
                        children: 'children'
                    },
                    options: categoryOptions,
                    showSearch: {limit: 10000},
                    showCheckedStrategy: 'SHOW_CHILD',
                    maxTagCount: 1
                }
            }},
            commodityModelFuzzy: {
                type: 'string',
                title: '商品型号',
                hidden: '{{!formData.productLineValue}}',
                widget: 'input',
                placeholder: '请输入商品型号',
                props: {
                    maxLength: 100
                }
            },
            commodityCodeFuzzy: {
                type: 'string',
                title: '商品编码',
                hidden: '{{!formData.productLineValue}}',
                widget: 'input',
                placeholder: '请输入商品编码',
                props: {
                    maxLength: 100
                }
            },
            Footer: {
                cellSpan: 4,
                type: 'string',
                hidden: '{{!formData.productLineValue}}',
                widget: 'FormFooter'
            },
            FormTable: {
                type: 'string',
                cellSpan: 4,
                hidden: '{{!formData.productLineValue}}',
                widget: 'FormTable'
            }
        }
    }
    const runAsync = () => {
        const list: commodityType[] = selectedRows.map((i, index) => {
            return {
                ...i,
                // id: i?.commodityId,
                productLineValue: formRef.current?.getValues()['productLineValue'],
                specificationList: i.specificationList?.filter(o => selectedRowExpendKeys[i.commodityId].includes(o.productionCodeId))
            }
        })
        const result = list.reduce((acc: commodityType[], item) => {
            // 如果 specificationList 有值
            if (item.specificationList && item.specificationList.length > 0) {
                // 为每个规格生成新的对象
                item.specificationList.forEach(spec => {
                    // 创建新对象，保留原始属性（排除specificationList）
                    const { ...rest } = item;
                    const newObj = {
                        ...rest,
                        // 将规格的属性添加到新对象中
                        ...spec,
                        // 明确设置 productionCodeId 为主键属性
                        productionCodeId: spec.productionCodeId
                    };
                    acc.push(newObj);
                });
            } else {
                // specificationList 没有值，保留原对象
                acc.push(item);
            }
            return acc;
        }, []);
        onSubmit(result.map((i: any) => ({
            ...i,
            commoditySource: type =='consult'? 2:1,
            key: `${i.commodityId}+${i.productionCodeId || ''}`,
        })))
    }
    const countArraylength = useMemo(() =>  {
        let total = 0;
        
        // 遍历对象的所有属性值
        for (let key in selectedRowExpendKeys) {
            if (selectedRowExpendKeys.hasOwnProperty(key)) {
                const arr = selectedRowExpendKeys[key];
                // 如果是数组
                if (Array.isArray(arr)) {
                    // 空数组计1，非空数组按长度计算
                    total += arr.length === 0 ? 1 : arr.length;
                }
            }
        }
        
        return total;
    }, [selectedRowExpendKeys])
    const Footer = useMemoizedFn(() => (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}
        >
            <span>已选择{countArraylength}项</span>
            <Space size={16}>
                <Button type="primary" ghost onClick={() => close()}>
                    取消
                </Button>
                <Button
                    type="primary"
                    disabled={selectedRows.length ? false : true}
                    onClick={() => {
                        runAsync()
                    }}
                >
                    确定
                </Button>
            </Space>
        </div>
    ))
    return <>
        <Modal
            title={type == 'consult'? '选择咨询单商品':"选择商品"}
            open={open}
            width={'calc(100vw - 240px)'}
            style={{ top: 60 }}
            onCancel={() => close()}
            footer={<Footer />}>
            <div>
                <FormRender
                    // className={modules.content}
                    style={{ width: '100%' }}
                    ref={formRef}
                    colon={true}
                    schema={formList}
                    watch={watch}
                    widgets={{ FormFooter, FormTable }}
                />
            </div>
        </Modal>
    </>
})