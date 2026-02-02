import { getCurrentOrgProductLine, getLineValue, getProductLineDeliveryCategoryTree } from "@/api/finance/price-apply"
import FormRender, { Schema, FormInstance } from '@/components/form-render'
import { deepCopy } from "@/utils/common"
import { lodashToFixed, ModalTypeEnum } from "@/views/finance/price-apply/components/const"
import { MinusSquareOutlined, PlusSquareOutlined } from "@ant-design/icons"
import { useMemoizedFn, useSetState } from "@shared/deps/ahooks"
import { Button, Checkbox, CheckboxChangeEvent, Modal, Space, Table, TableColumnsType, TableRowSelection } from "@shared/deps/antd"
import { useContext, useEffect, useRef, useState, useMemo } from "@shared/deps/react"
import OverLine from "@shared/src/components/overLine"
import { useLocation } from "react-router-dom"
import { MainContext } from '@/components/layouts'
import { getConsultCommodity, getProductLineCategoryTree, mallCommoditySearch } from "@/api/finance/pre-apply"
import { StoreState } from "@/store"
import { useSelector } from "react-redux"

interface Commodity {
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
// 类型定义
interface PropertyItem {
  propertyName: string;
  propertyValue: string;
}

interface Specification {
  productionCodeId: number;
  displayName: string;
  productionCode: string;
  standardPrice: number | null;
  propertyList: PropertyItem[];
}
interface CheckedData {
  // 没有规格列表的商品
  commodities: Commodity[];
  // 有规格列表的商品，以规格形式存储
  specifications: Array<Commodity & Specification>;
}
// 禁用的数据类型
interface DisabledData {
  // 禁用的无规格商品
  disabledCommodities: number[];
  // 禁用的规格
  disabledSpecifications: number[];
}
// 勾选状态管理 Hook
const useSelectionManager = (data: Commodity[], initialDisabledData?: DisabledData) => {
  const [selectedParentKeys, setSelectedParentKeys] = useState<number[]>([]);
  const [selectedSpecKeys, setSelectedSpecKeys] = useState<number[]>([]);
    const [expandedRowKeys, setExpandedRowKeys] = useState<number[]>([]);
    const [disabledParentKeys, setDisabledParentKeys] = useState<number[]>([]);
  const [disabledSpecKeys, setDisabledSpecKeys] = useState<number[]>([]);
      useEffect(() => {
    if (initialDisabledData) {
        const { disabledCommodities, disabledSpecifications } = initialDisabledData;
        setDisabledParentKeys(disabledCommodities)
        setDisabledSpecKeys(disabledSpecifications)
      // 自动选中已禁用的数据
    }
  }, [initialDisabledData]);

  // 获取有规格列表的商品ID
  const specParentIds = useMemo(() => {
    return data
      .filter(item => item.specificationList && item.specificationList.length > 0)
      .map(item => item.key);
  }, [data]);

  // 获取无规格列表的商品ID
  const nonSpecParentIds = useMemo(() => {
    return data
      .filter(item => !item.specificationList || item.specificationList.length === 0)
      .map(item => item.key);
  }, [data]);
    // 检查是否已禁用
  const isParentDisabled = (key: number) => disabledParentKeys.includes(key);
  const isSpecDisabled = (id: number) => disabledSpecKeys.includes(id);

  // 处理父级商品的勾选
  const handleParentSelect = (record: Commodity, checked: boolean) => {
    const hasSpecs = record.specificationList && record.specificationList.length > 0;
    
    if (hasSpecs) {
      // 有规格的商品
      const specIds = record.specificationList!.map(spec => spec.productionCodeId);
      
      if (checked) {
        // 勾选父级，自动勾选所有规格
        setSelectedSpecKeys(prev => {
          const otherSpecs = prev.filter(id => !specIds.includes(id));
          return [...otherSpecs, ...specIds];
        });
        setSelectedParentKeys(prev => [...prev, record.key]);
      } else {
        // 取消勾选父级，取消勾选所有规格
        setSelectedSpecKeys(prev => prev.filter(id => !specIds.includes(id)));
        setSelectedParentKeys(prev => prev.filter(key => key !== record.key));
      }
    } else {
      // 无规格的商品
      if (checked) {
        setSelectedParentKeys(prev => [...prev, record.key]);
      } else {
        setSelectedParentKeys(prev => prev.filter(key => key !== record.key));
      }
    }
  };

  // 处理全选/全不选
  const handleSelectAll = (selected: boolean, selectedRows: Commodity[], changeRows: Commodity[]) => {
    if (selected) {
      // 全选
      const allParentKeys = data.map(item => item.key);
      const allSpecKeys = data.reduce<number[]>((acc, item) => {
        if (item.specificationList) {
          return [...acc, ...item.specificationList.map(spec => spec.productionCodeId)];
        }
        return acc;
      }, []);
      
      setSelectedParentKeys(allParentKeys);
      setSelectedSpecKeys(allSpecKeys);
    } else {
      // 全不选
      setSelectedParentKeys([]);
      setSelectedSpecKeys([]);
    }
  };

  // 父级表格的勾选状态计算
  const parentSelection = {
    selectedRowKeys: selectedParentKeys,
      onSelectAll: handleSelectAll,
    onSelect: handleParentSelect,
    getCheckboxProps: (record: Commodity) => {
      const hasSpecs = record.specificationList && record.specificationList.length > 0;
      
      if (hasSpecs) {
        const specIds = record.specificationList!.map(spec => spec.productionCodeId);
        const allSpecsSelected = specIds.every(id => selectedSpecKeys.includes(id));
        const someSpecsSelected = specIds.some(id => selectedSpecKeys.includes(id)) && !allSpecsSelected;
        
        return {
          indeterminate: someSpecsSelected,
            checked: allSpecsSelected,
         disabled: isParentDisabled(record.key)
        };
      }
      
      return {
        indeterminate: false,
          checked: selectedParentKeys.includes(record.key),
         disabled: isParentDisabled(record.key)
      };
    }
  };

  // 子表格（规格列表）的勾选状态计算
  const getChildSelection: any = (parentRecord: Commodity) => {
    if (!parentRecord.specificationList) return null;
    
    const specIds = parentRecord.specificationList.map(spec => spec.productionCodeId);
    const selectedSpecIds = selectedSpecKeys.filter(id => specIds.includes(id));
    
    return {
      selectedRowKeys: selectedSpecIds,
      onChange: (selectedKeys: React.Key[]) => {
        const keys = selectedKeys as number[];
        
        // 更新规格选中状态
        setSelectedSpecKeys(prev => {
          const otherSpecs = prev.filter(id => !specIds.includes(id));
          return [...otherSpecs, ...keys];
        });
        
        // 更新父级选中状态
        const allSelected = keys.length === specIds.length;
        if (allSelected && !selectedParentKeys.includes(parentRecord.key)) {
          setSelectedParentKeys(prev => [...prev, parentRecord.key]);
        } else if (!allSelected && selectedParentKeys.includes(parentRecord.key)) {
          setSelectedParentKeys(prev => prev.filter(key => key !== parentRecord.key));
        }
        },
       getCheckboxProps: (spec: Specification) => ({
        disabled: isSpecDisabled(spec.productionCodeId)
      })
    };
  };

  // 监听规格选中状态变化，更新对应的父级选中状态
  useEffect(() => {
    // 对于有规格的父级，检查其规格是否全部选中
    specParentIds.forEach(parentId => {
      const parentItem = data.find(item => item.key === parentId);
      if (!parentItem?.specificationList) return;
      
      const specIds = parentItem.specificationList.map(spec => spec.productionCodeId);
      const allSpecsSelected = specIds.every(id => selectedSpecKeys.includes(id));
      
      if (allSpecsSelected && !selectedParentKeys.includes(parentId)) {
        // 如果所有规格都选中，但父级未选中，则选中父级
        setSelectedParentKeys(prev => [...prev, parentId]);
      } else if (!allSpecsSelected && selectedParentKeys.includes(parentId)) {
        // 如果不是所有规格都选中，但父级已选中，则取消选中父级
        setSelectedParentKeys(prev => prev.filter(key => key !== parentId));
      }
    });
  }, [selectedSpecKeys, specParentIds, data]);

  // 获取最终提交的数据
  const getCheckedData = (): CheckedData => {
    const result: CheckedData = {
      commodities: [],
      specifications: []
    };

    data.forEach(item => {
      if (item.specificationList && item.specificationList.length > 0) {
        // 有规格列表的商品
        const selectedSpecs = item.specificationList.filter(spec => 
          selectedSpecKeys.includes(spec.productionCodeId)
        );
        
        selectedSpecs.forEach(spec => {
          const { specificationList, ...commodityWithoutSpecs } = item;
          result.specifications.push({
            ...commodityWithoutSpecs,
            ...spec
          } as any);
        });
      } else {
        // 没有规格列表的商品
        if (selectedParentKeys.includes(item.key)) {
          result.commodities.push(item);
        }
      }
    });

    return result;
  };

  // 获取所有选中的数据（合并格式）
  const getAllCheckedData = () => {
    const { commodities, specifications } = getCheckedData();
    return [...commodities, ...specifications];
  };

  // 展开/收起行
  const handleExpand = (expanded: boolean, record: Commodity) => {
    if (expanded) {
      setExpandedRowKeys(prev => [...prev, record.key]);
    } else {
      setExpandedRowKeys(prev => prev.filter(key => key !== record.key));
    }
  };

  return {
    parentSelection,
    getChildSelection,
    getCheckedData,
    getAllCheckedData,
    expandedRowKeys,
    handleExpand,
    selectedSpecKeys,
    selectedParentKeys,
    handleParentSelect
  };
};
export default (({ dict, open, close, onSubmit, productLineValue, projectId, value, type, disabledLine, sceneType }: any) => {
    const { state } = useLocation()
    const { user } = useSelector((store: StoreState) => store.counter)
    const formRef = useRef<FormInstance>(null)
    const [categoryOptions, setCategoryOptions] = useState()
    const [selectedRowKey, setSelectedRowKey] = useState<React.Key[]>([])
    const [expandedRows, setExpandedRows] = useState<number[]>([])
    const [selectedRows, setSelectedRows] = useState<Commodity[]>([])
    const [selectedRowExpendKeys, setSelectedRowExpendKeys] = useState<Record<number, React.Key[]>>({})
    const [selectedRowKeyOptions, setSelectedRowKeyOptions] = useState<Record<number, { indeterminate: boolean, checked: boolean }>>({})
    const [allList, setAllList] = useState<{ [key: string]: any }>({})
    const { scrollSize } = useContext(MainContext)
    const [productTypeList, setProductTypeList] = useState([])

    const expandedRowRender = useMemoizedFn((myprops: Commodity, selectedRows, setSelectedRows) => {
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
                rowSelection={getChildSelection(myprops)}
                columns={columns}
                rowKey={'productionCodeId'}
                dataSource={myprops?.specificationList ?? []}
                pagination={false} />
        </div>
    })
    const [tableData, setTableData] = useSetState<{
        data: Commodity[]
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
        const disabledIds = useMemo(() => {
            const disabledIds: { disabledCommodities: number[]; disabledSpecifications: number[] } = {
             disabledCommodities:[],
                // 禁用的规格
                disabledSpecifications:[],
        };
        function addToDisabledIds(item: any) {
            if (!item) return;

            // 添加 commodityId 到 list（去重）
            if (item.commodityId && !disabledIds.disabledCommodities.includes(item.commodityId)) {
                disabledIds.disabledCommodities.push(item.consultId?`${item.commodityId}+${item.consultId}`:item.commodityId);
            }

            // 添加 productionCodeId 到 specs（如果存在）
            if (item.productionCodeId && !disabledIds.disabledSpecifications.includes(item.productionCodeId)) {
                disabledIds.disabledSpecifications.push(item.productionCodeId);
            }
        }
        value?.forEach((item: any) => addToDisabledIds(item))
        return disabledIds
    }, [value])

          const {
    parentSelection,
    getChildSelection,
    getCheckedData,
    getAllCheckedData,
    expandedRowKeys,
    handleExpand
  } = useSelectionManager(tableData.data, disabledIds);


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

    const _getDeliveryCategoryTree = useMemoizedFn(async (productType: string) => {
        await getProductLineCategoryTree({ productLineValue: productType }).then(({ data }) => {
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
            width: '130px',
            render: (text: string, record: any, index: number) => <div>
                {record.specificationList?.length > 0 ?
                    record.expand ? (
                        <MinusSquareOutlined style={{ color: '#503FA6' }} onClick={() => handleExpandedRowsChange(record?.commodityId, -1)} />
                    ) : (
                        <PlusSquareOutlined style={{ color: '#503FA6' }} onClick={() => handleExpandedRowsChange(record?.commodityId, 1)} />
                    ) : <span style={{ width: '14px', display: 'inline-block' }}></span>
                }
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
                rowSelection={parentSelection}
                expandable={{
                    // childrenColumnName: 'specificationList',
                    // expandedRowKeys: expandedRows,
                    expandedRowKeys: expandedRows,
					expandedRowRender,
					showExpandColumn: false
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
        const checkedData = getAllCheckedData();
        console.log('提交数据:', checkedData);
        onSubmit(checkedData.map((i: any) => ({
            ...i,
            commoditySource: type =='consult'? 2:1,
            key: `${i.commodityId}+${i.productionCodeId || ''}`,
        })))
        // const list: Commodity[] = selectedRows.map((i, index) => {
        //     return {
        //         ...i,
        //         // id: i?.commodityId,
        //         productLineValue: formRef.current?.getValues()['productLineValue'],
        //         specificationList: i.specificationList?.filter(o => selectedRowExpendKeys[i.commodityId].includes(o.productionCodeId))
        //     }
        // })
        // const result = list.reduce((acc: Commodity[], item) => {
        //     // 如果 specificationList 有值
        //     if (item.specificationList && item.specificationList.length > 0) {
        //         // 为每个规格生成新的对象
        //         item.specificationList.forEach(spec => {
        //             // 创建新对象，保留原始属性（排除specificationList）
        //             const { ...rest } = item;
        //             const newObj = {
        //                 ...rest,
        //                 // 将规格的属性添加到新对象中
        //                 ...spec,
        //                 // 明确设置 productionCodeId 为主键属性
        //                 productionCodeId: spec.productionCodeId
        //             };
        //             acc.push(newObj);
        //         });
        //     } else {
        //         // specificationList 没有值，保留原对象
        //         acc.push(item);
        //     }
        //     return acc;
        // }, []);
        
    }
    const countArraylength = useMemo(() => {
        
        console.log(getAllCheckedData()?.map(i => i.commodityId), Array.from(new Set(getAllCheckedData()?.filter(i => i.commodityId))))
        return Array.from(new Set(getAllCheckedData()?.map(i => i.commodityId))).length
    }, [getAllCheckedData()])
    const Footer = useMemoizedFn(() => (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}
        >
            <span>已选择 {countArraylength} 项</span>
            <Space size={16}>
                <Button type="primary" ghost onClick={() => close()}>
                    取消
                </Button>
                <Button
                    type="primary"
                    // disabled={selectedRows.length ? false : true}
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