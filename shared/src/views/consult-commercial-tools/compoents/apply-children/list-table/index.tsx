import { Button, Cascader, Form, FormInstance, Input, InputNumber, message, Popconfirm, Select, Space, Table, TableColumnsType, Typography } from "@shared/deps/antd";
import { PlusCircleOutlined } from "@ant-design/icons";
import { useEffect, useState } from "@shared/deps/react";
import useCategoryOptions from "@shared/src/views/consult-technology/other-technology/detail/config";
import { getCommodityCategoryTree } from "@/api/consult/technical";
import { ICapions } from "../interface";
import { findPathByName } from "../config";

interface IProps {
    form: FormInstance<any>
    fieldName?: string
    type: string;          //view edit
    // dict: any;
    onSetImport?: Function
    dict?: any
    captions?: ICapions[]
    consultType?: number | string
}

interface ExpandedDataType {
    commodityCode?: string
    code?: string
    consultOrderPriceId?: number
    consultOrderPriceItemId?: number
    id?: number
    modelOrName?: string
    qty?: number
    type?: number
    key?: number
}

type Option = {
    value: string;
    label: string;
    disabled?: boolean;
    children?: Option[];
}

export default ({ form, fieldName, type, dict, captions, consultType }: IProps) => {
    const TYPE = fieldName || "materialDetailList";

    // 控制单行编辑状态：key为物料id，value为是否编辑
    const [editRow, setEditRow] = useState<Record<string, boolean>>({ default: true });

    // 点编辑后的列数据
    const [editListData, setEditListData] = useState<Record<string, ExpandedDataType>>()

    const columns = ({ remove, fieldsData }: any): TableColumnsType<ExpandedDataType> => {
        return type == "edit"
            ? [
                {
                    width: 60,
                    fixed: 'left',
                    title: '序号',
                    dataIndex: 'index',
                    render: (_, record, index) => {
                        return index + 1
                    }
                },
                {
                    title: '操作',
                    width: 60,
                    render: (_, record, index) => {
                        const status = editRow[record.key as any]
                        const endRemove = () => {
                            if (fieldsData?.length > 1) {
                                remove(index)
                            } else {
                                message.error('至少要有一条数据')
                            }
                        }
                        // 设置数据和是否编辑
                        const setItemData = () => {
                            setEditRow((prev: any) => ({
                                ...prev,
                                [record.key as any]: !prev[record.key as any]
                            }))
                            setEditListData((prev) => ({
                                ...prev,
                                [record.key as keyof string]: record
                            }))
                        }
                        return <Space size={'small'}>
                            {/* <Typography.Link
                                onClick={async () => {
                                    // 辅助函数：获取当前行的所有字段路径
                                    const getCurrentRowFields = (index: number) => {
                                        const fields = ['categoryId', 'model', 'qty', 'unit', 'commodityCode', 'purchaseCode', 'brand'];
                                        return fields.map(field => [TYPE, index, field]);
                                    };
                                    if(status){
                                        console.log([getCurrentRowFields(index)]);
                                        console.log(await form.validateFields([...getCurrentRowFields(index)]));
                                        // 保存要把最近的数据更新上去
                                        setItemData()
                                    }else{
                                        // 编辑要把原始的数据更新上去
                                        setItemData()
                                    }
                                    
                                }}
                            >
                                {status ? '保存' : '编辑'}
                            </Typography.Link> */}
                            {/* <Popconfirm 
                                title={'此为新增数据，取消则会移除该条数据，请确认'} 
                                disabled={!status || !!editListData?.[record.key as any]}
                                // open={status && !editListData?.[record.key as any]}
                                onConfirm={() => {
                                    endRemove()
                                }}>
                                <Typography.Link 
                                    type={status ? undefined : 'danger'}
                                    onClick={() => {
                                        console.log(editListData?.[record.key as any], 'ddfdfdfd');
                                        
                                        if(status && editListData?.[record.key as any]){
                                            form.setFieldValue([TYPE, index], editListData?.[record.key as any])
                                            setEditRow((prev: any) => ({
                                                ...prev,
                                                [record.key as any]: !prev[record.key as any]
                                            }))
                                        }
                                    }}>
                                    {status ? '取消' : '移除'}
                                </Typography.Link>
                            </Popconfirm> */}
                            <Typography.Link
                                type={'danger'}
                                onClick={() => { endRemove() }}>
                                {'移除'}
                            </Typography.Link>


                        </Space>
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>商品品类</div>,
                    dataIndex: 'categoryId',
                    width: 240,
                    render: (value, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "categoryId"]}
                                rules={[{ required: true, message: "请选择类型" }]}
                            >
                                <Cascader
                                    disabled={editRow[record.key as any] ? false : true}
                                    showSearch
                                    fieldNames={{ label: 'name', value: 'id' }}
                                    options={captions?.filter((item => item.name === '专用工具' || item.name === '工程辅材'))?.map(item => {
                                        const showListName: Record<number, string> = {
                                            8: '工程辅材',
                                            9: '专用工具'
                                        }
                                        const isShowName = consultType && showListName?.[Number(consultType)]
                                        return {
                                            ...item,
                                            disabled: isShowName !== item.name,
                                            // 第二层也要禁用
                                            children: item?.children?.map(item => {
                                                return {
                                                    ...item,
                                                    disabled: isShowName !== item.name,
                                                }
                                            })
                                        }
                                    })}
                                    placeholder='请选择' />
                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>商品型号</div>,
                    dataIndex: 'model',
                    width: 140,
                    render: (value, record, index) => {
                        return (
                            editRow[record.key as any] ? <Form.Item
                                name={[index, "model"]}
                                rules={[
                                    { required: true, message: "请输入" },
                                    ({ getFieldValue, setFields }) => ({
                                        validator(_, value) {
                                            const values = getFieldValue(TYPE)
                                            const hasRepeatValue = values.some(
                                                (i: any, idx: number) => idx !== index && i.model === value
                                            )
                                            if (hasRepeatValue && value) {
                                                return Promise.reject('商品型号重复')
                                            }

                                            return Promise.resolve();
                                        },
                                    }),
                                ]}
                            >
                                <Input placeholder="请输入" max={100} />
                            </Form.Item> : value
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>数量</div>,
                    dataIndex: 'qty',
                    width: 100,
                    render: (value, record, index) => {
                        return (
                            editRow[record.key as any] ? <Form.Item
                                name={[index, "qty"]}
                                rules={[{ required: true, message: "请输入" }]}
                            >
                                <InputNumber
                                    min={0.01}
                                    max={99999.99}
                                    controls={false}
                                    precision={2}
                                    placeholder="请输入"
                                />
                            </Form.Item> : value
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>单位</div>,
                    dataIndex: 'unit',
                    width: 100,
                    render: (value, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "unit"]}
                                rules={[{ required: true, message: "请输入" }]}
                            >
                                <Select
                                    disabled={editRow[record.key as any] ? false : true}
                                    placeholder="请选择"
                                    options={dict?.map?.consult_commodity_unit} />
                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div>商品编码 <span style={{ fontWeight: 'normal' }}>即400编码</span></div>,
                    dataIndex: 'commodityCode',
                    width: 140,
                    render: (value, record, index) => {
                        return (
                            editRow[record.key as any] ? <Form.Item
                                name={[index, "commodityCode"]}
                                dependencies={[[index, 'purchaseCode']]}
                                rules={[
                                    ({ getFieldValue, setFields }) => ({
                                        validator(_, value) {
                                            const fieldAValue = getFieldValue([TYPE, index, 'purchaseCode']);

                                            // 如果 采购编码 有值，则 商品编码 必填
                                            if (fieldAValue && !value) {
                                                return Promise.reject(new Error('请输入'));
                                            }

                                            const values = getFieldValue(TYPE)
                                            const hasRepeatValue = values.some(
                                                (i: any, idx: number) => idx !== index && i.commodityCode === value
                                            )
                                            if (hasRepeatValue && value) {
                                                return Promise.reject('商品编码重复')
                                            }

                                            return Promise.resolve();
                                        },
                                    }),
                                ]}
                            >
                                <Input placeholder="请输入" max={100} />
                            </Form.Item> : value
                        )
                    }
                },
                {
                    title: <div>采购编码 <span style={{ fontWeight: 'normal' }}>即998编码</span></div>,
                    dataIndex: 'purchaseCode',
                    width: 140,
                    render: (value, record, index) => {
                        return (
                            editRow[record.key as any] ? <Form.Item
                                name={[index, "purchaseCode"]}
                                dependencies={[[index, 'commodityCode']]}
                                rules={[
                                    ({ getFieldValue, setFields }) => ({
                                        validator(_, value) {
                                            const fieldAValue = getFieldValue([TYPE, index, 'commodityCode']);
                                            // 如果 商品编码 有值，则 采购编码 必填
                                            if (fieldAValue && !value) {
                                                return Promise.reject(new Error('请输入'));
                                            }

                                            const values = getFieldValue(TYPE)
                                            const hasRepeatValue = values.some(
                                                (i: any, idx: number) => idx !== index && i.purchaseCode === value
                                            )
                                            if (hasRepeatValue && value) {
                                                return Promise.reject('采购编码重复')
                                            }

                                            return Promise.resolve();
                                        },
                                    }),
                                ]}
                            >
                                <Input
                                    max={100}
                                    placeholder="请输入"
                                // onChange={e => {
                                //     form.setFields([{
                                //         name: [TYPE, index, 'purchaseCode'],
                                //         rules: 
                                //     }])
                                // }}
                                />
                            </Form.Item> : value
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>厂家</div>,
                    dataIndex: 'brand',
                    width: 120,
                    render: (value, record, index) => {
                        return (
                            editRow[record.key as any] ? <Form.Item
                                name={[index, "brand"]}
                                rules={[{ required: true, message: "请输入" }]}
                            >
                                <Input placeholder="请输入" max={100} />
                            </Form.Item> : value
                        )
                    }
                }
            ] : [
                {
                    width: 60,
                    fixed: 'left',
                    title: '序号',
                    dataIndex: 'index',
                    render: (_, record, index) => {
                        return index + 1
                    }
                },
                {
                    title: '商品品类',
                    dataIndex: 'categoryPathName',
                    width: 240,
                },
                {
                    title: '商品型号',
                    dataIndex: 'model',
                    width: 200,
                },
                {
                    title: '数量',
                    dataIndex: 'qty',
                    width: 60,
                },
                {
                    title: '单位',
                    dataIndex: 'unit',
                    width: 60,
                    render: (value, record) => {
                        return dict?.consult_commodity_unit?.[value]
                    }
                },
                {
                    title: <div>商品编码 <span style={{ fontWeight: 'normal' }}>即400编码</span></div>,
                    dataIndex: 'commodityCode',
                    width: 140,
                },
                {
                    title: <div>采购编码 <span style={{ fontWeight: 'normal' }}>即998编码</span></div>,
                    dataIndex: 'purchaseCode',
                    width: 140,
                },
                {
                    title: '厂家',
                    dataIndex: 'brand',
                    width: 200,
                },
            ]
    }

    return (
        <Form form={form}>
            <Form.List name={'materialDetailList'}>
                {(fields, { add, remove }) => {
                    const addList = () => {
                        const key = Math.random()
                        add({
                            key,
                            // 默认赋值
                            categoryId: captions && findPathByName(captions, consultType === 8 ? '工程辅材' : '专用工具')
                        })
                        setEditRow((prev: any) => ({
                            ...prev,
                            [key]: true
                        }))
                    }
                    const fieldsData: ExpandedDataType[] | undefined = form.getFieldValue(TYPE);
                    return (
                        <>
                            <div>
                                <Table
                                    rowKey={(record: ExpandedDataType) =>
                                        `${record.key}+${record.modelOrName}+${record.type}+${record.qty}`
                                    }
                                    columns={columns({ remove: remove, fieldsData })}
                                    dataSource={fieldsData}
                                    pagination={false}
                                    scroll={{ x: 1200 }}
                                />
                                {type == "edit" && (
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            border: "0.5px dashed #d9d7e4",
                                            color: "#ecebf0",
                                            borderRadius: '0 0 8px 8px'
                                        }}
                                    >
                                        <Button
                                            type="link"
                                            icon={<PlusCircleOutlined />}
                                            // block
                                            onClick={() =>
                                                fieldsData && fieldsData?.length > 99
                                                    ? message.error("最多100行，新增失败")
                                                    : addList()
                                            }
                                        >
                                            添加
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </>
                    )
                }}
            </Form.List>
        </Form>
    )
}