import { REG_EXP } from "@/const"
import { FormInstance, Form, Input, Cascader, Tooltip, Table, Typography, Button, Alert } from '@shared/deps/antd'
import { ExclamationCircleFilled } from '@ant-design/icons';
import { get } from '@shared/deps/lodash'
import type { CascaderProps, GetProp, ColumnsType } from '@shared/deps/antd';
import { QuestionCircleFilled, EditOutlined } from '@ant-design/icons'
import { INPUT_GOODS_FORM_LIST_KEY } from "../../components/input-goods-drawer/config"
import { useEffect, useImperativeHandle, useState } from '@shared/deps/react'
import { getCategoryTree, getMiddlePlatformCategoryTree } from "@/api/commodity"
import SetCategoryModal from "./set-category-modal"
import modules from '../index.module.scss'
import { getSeriesTableData } from "@/api/commodity/batch"

type IProps = {
    fieldsData: any
    tableRef: any
    ids: number[]
}
type DefaultOptionType = GetProp<CascaderProps, 'options'>[number];

const UpdateSeries: React.FC<IProps> = ({ tableRef, ids }) => {
    const [form] = Form.useForm()
    const [open, setOpen] = useState(false)
    const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
    const [cateOptions, setCateOptions] = useState<undefined | any[]>(undefined)
    const [tableData, setTableData] = useState<any[]>([])
    const handleSetCategoryType = (form: FormInstance, index: number, type: boolean) => {
        form.setFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'], type)
        type ? form.setFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'category'], undefined)
        : ''
    }
    const filter = (inputValue: string, path: DefaultOptionType[]) =>
        path.some(
          (option) => (option.name as string)?.indexOf(inputValue) > -1,
        );
    const inputDrawerColumns = (params: {
        form: FormInstance
        cateOptions?: any
        dict?: any
    }): ColumnsType<any> => {
        const {  form, cateOptions } = params
        return [
            {
                title: '序号',
                width: 70,
                render: (_, record, index) => {
                    return index + 1
                }
            },
            {
                title: (
                    <div>
                        <span style={{ color: '#F03C3C' }}>*</span>商品类目
                    </div>
                ),
                dataIndex: 'category',
                width: 680,
                render: (_, record, index) => {
                    return (
                        <Form.Item
                            shouldUpdate={(prevValue, curValue) => {
                                const prevInput = get(prevValue, [INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'])
                                const curInput = get(curValue, [INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'])
                                return prevInput !== curInput
                            }}
                        >
                            {() => {
                                const isInput = form.getFieldValue([INPUT_GOODS_FORM_LIST_KEY, index, 'isInput'])
                                return (
                                    <div className={modules['drawer-category']}>
                                        {isInput ? (
                                            <Form.Item
                                                className={modules['drawer-category-select']}
                                                name={[index, 'categoryPathName']}
                                                rules={[
                                                { required: true, message: '请选择商品类目' },
                                                    {
                                                        validator: (_, values: string) => {
                                                            if (!values) {
                                                                return Promise.reject('请输入商品类目')
                                                            }
                                                            const arr = values?.split('/')
                                                            if (
                                                                arr?.length !== 3 ||
                                                                (arr?.length === 3 && arr.some(i => i === ''))
                                                            ) {
                                                                return Promise.reject('未包含全部三级类目')
                                                            }
                                                            // if (REG_EXP[7].test(values)) {
                                                            //     return Promise.reject(
                                                            //         '请输入中文、大小写字母、数字、标点符号或特殊符号！'
                                                            //     )
                                                            // }
                                                            return Promise.resolve()
                                                        }
                                                    }
                                                ]}
                                            >
                                                <Input
                                                    placeholder="请输入商品类目"
                                                    maxLength={100}
                                                    suffix={
                                                        <div
                                                            className={modules['drawer-primary-color']}
                                                            onClick={() => handleSetCategoryType(form, index, false)}
                                                        >
                                                            恢复选择
                                                        </div>
                                                    }
                                                />
                                            </Form.Item>
                                        ) : (
                                            <>
                                                <Form.Item
                                                    name={[index, 'category']}
                                                    initialValue={record.categoryPathName}
                                                    rules={[{ required: true, message: '请选择商品类目' }]}
                                                    className={modules['drawer-category-category']}
                                                >
                                                        {cateOptions?.length>0 && <Cascader
                                                            fieldNames={{
                                                                label: 'name',
                                                                value: 'key',
                                                                children: 'children'
                                                            }}
                                                            showSearch={{ filter }}
                                                            onChange={(value, selectedOptions) => {
                                                                form.setFieldValue(
                                                                    [INPUT_GOODS_FORM_LIST_KEY, index, 'categoryPathName'],
                                                                    selectedOptions?.map(p => p['name']).join('/')
                                                                )
                                                                
                                                            }}
                                                            options={cateOptions}
                                                            placeholder="请选择商品类目"
                                                            // showCheckedStrategy="SHOW_CHILD"
                                                            // displayRender={(label: string[]) => label.join('/')}
                                                        />}
                                                </Form.Item>
                                            </>
                                        )}
                                    
                                        <div className={modules['drawer-category-icon-wrapper']}>
                                            <Tooltip
                                                color="#ececec"
                                                getTooltipContainer={() => document.body}
                                                className={modules['drawer-category-tooltip']}
                                                title={
                                                    <div className={modules['drawer-category-tooltip']}>
                                                        <span>找不到匹配的分类，请点击：</span>
                                                        <span
                                                            className={modules['drawer-primary-color']}
                                                            onClick={() => handleSetCategoryType(form, index, true)}
                                                        >
                                                            自定义
                                                            <EditOutlined />
                                                        </span>
                                                    </div>
                                                }
                                            >
                                                <QuestionCircleFilled className={modules['drawer-category-icon']} />
                                            </Tooltip>
                                        </div>
                                    </div>
                                )
                            }}
                        </Form.Item>
                    )
                }
            },
            {
                title:'型号',
                width: 280,
                dataIndex: 'commodityModel',
            },
            {
                title: '商品编码',
                dataIndex: 'commodityCode',
            }
        ]
    }
    const getCateData = () => {
        getMiddlePlatformCategoryTree().then(res => {
            let tempData = res.data
            const convertData = (data: Array<any>) => {
                data.forEach(item => {
                    if (item.children) {
                        convertData(item.children)
                    }
                    item.key = item.id
                })
            }
            convertData(tempData)
                setCateOptions(tempData)
            })
    }
    const handleBatchItems = (values: any) => {
        const goods = form.getFieldValue('goods') || [];
        const updatedGoods = goods.map((item: any) => (
            selectedRowKeys.includes(item.middlePlatformCommodityId) ?{
            ...item,
            ...values, // 保留其他字段，添加/覆盖 name
            isInput: !values.category
        }: item));
        form.setFieldsValue({ goods: updatedGoods });
        setOpen(false)
    }
    const handleSetCategory = () => {
        setOpen(true)
    }
    useEffect(() => {
        // getCateData()
    }, [])
    useEffect(() => {
        getCateData()
        getSeriesTableData(ids).then(res => {
            setTableData(res.data)
            form.setFieldsValue({
                [INPUT_GOODS_FORM_LIST_KEY]: res.data
            })
        })
    }, [ids])
    useImperativeHandle(tableRef, () => ({
        getSeriesData: async () => {
            const values = await form.validateFields()
            return values[INPUT_GOODS_FORM_LIST_KEY]
        }
    }))
    
    return (
        <Form form={form} initialValues={{
            goods: tableData
        }}>
            <Alert
                type="error"
                icon={<ExclamationCircleFilled />}
                style={{ marginBottom: 16 }} showIcon message={'若有新的【产品大类】，请联系系统管理员新增！'} />
            <div style={{display:'flex', justifyContent:'space-between', alignItems:'center',marginBottom: 16}}>
                <Button type='primary' disabled={selectedRowKeys.length === 0} onClick={handleSetCategory}>批量设置类目</Button>
                <div>
                    已选择 {selectedRowKeys.length} 项
                </div>
            </div>
            <Form.List name={INPUT_GOODS_FORM_LIST_KEY}>
                {(fields, { add, remove }) => {
                    const fieldsData = form.getFieldValue(INPUT_GOODS_FORM_LIST_KEY)
                    return (
                        <>
                            <Table
                                columns={inputDrawerColumns({ form, cateOptions })}
                                rowKey={record => record.middlePlatformCommodityId}
                                pagination={false}
                                virtual
                                scroll={{ x: 1250, y: 800 }}
                                dataSource={fieldsData}
                                rowSelection={{
                                    columnWidth: 60,
                                    selectedRowKeys,
                                    onChange: (selectedRowKeys: React.Key[], selectedRows: any) => {
                                        setSelectedRowKeys(selectedRowKeys)
                                    }
                                }}
                            />
                        </>)
                }}
            </Form.List>
            {/* <Form.Item shouldUpdate>
							{() => {
								return <pre>{JSON.stringify(form.getFieldsValue(), null, 2)}</pre>
							}}
            </Form.Item>  */}
            {open && <SetCategoryModal cateOptions={cateOptions} num={selectedRowKeys.length} open={open} onOk={handleBatchItems} onClose={() => setOpen(false)} />}
    </Form>)
}

export default UpdateSeries