import { Button, Cascader, Checkbox, Form, FormInstance, Input, InputNumber, message, Popconfirm, Select, Space, Table, TableColumnsType, Typography } from "@shared/deps/antd";
import { PlusCircleOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { useEffect, useState } from "@shared/deps/react";
import { ICapions } from "../interface";
import { findPathByName } from "../config";
import SearchCode from "./search-code";
import ImportModal from "@/components/import-modal";
import { uploadMaterialImportFileTool, downloadFailRecordTool, getMaterialImportSuccessDataTool } from "@/api/consult/commercial-tool";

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
    noCode?: boolean
    materialName?: string
}

type Option = {
    value: string;
    label: string;
    disabled?: boolean;
    children?: Option[];
}

export default ({ form, fieldName, type, dict, captions, consultType, onSetImport }: IProps) => {
    const TYPE = fieldName || "materialDetailList";
    const [showImportModal, setShowImportModal] = useState<boolean>(false);
    const [isImport, setIsImport] = useState<boolean>(false);
    const onSetModel = (idx: number, item: any) => {
        const obj = form.getFieldValue([TYPE, idx]);
        // 删除会导致index改变，没删除的情况下，orginIndex相同，或者刚进来的时候，obj有数据，才赋值
        if (obj?.orginIndex === item?.orginIndex || (obj && !obj?.orginIndex)) {
            form.setFieldValue([TYPE, idx], {
                ...obj,
                // 回显要用生产用编码，这边的商品用编码对应下游的生产用编码
                commodityCode: item.productionCode,
                code: item.productionCode,
                // 增减设备、参考机型，取modal，增减物料，取skuName
                // 增加删减物料： 1 2 ；参考机型： 3 ；增加删减设备： 4 5
                modelOrName: obj?.type < 3 ? item.skuName : item.model,
                skuName: item.skuName,
                materialName: item.skuName,
                model: item.model,
                unit: dict?.map?.consult_commodity_unit?.find((u: any) => u.label === item.unit)?.value || item.unit,
                tipMsg: item.tipMsg,
                warningMsg: item.warningMsg,
                signalCode: item.signalCode,
                orginIndex: item?.orginIndex,
            });
            if (item.unit) {
                form.setFields([
                    { name: [TYPE, idx, "unit"], errors: [] },
                ]);
            }
            if (item.skuName) {
                form.setFields([
                    { name: [TYPE, idx, "materialName"], errors: [] },
                ]);
            }
            setTimeout(() => {
                item.tipMsg &&
                    form.setFields([
                        { name: [TYPE, idx, "commodityCode"], errors: [item.tipMsg] },
                    ]);
            }, 100);
        } else if (obj) {
            // obj有数据，把orginIndex赋值进去，后续即可进行赋值
            form.setFieldValue([TYPE, idx], {
                ...obj,
                orginIndex: item?.orginIndex,
            });
        }
        // setErrObj({
        // 	...errObj,
        // 	[item.productionCode + obj.key]: item.tipMsg
        // })
    };

    // useEffect(() => {
    // 初始化，一开始不要请求数据
    // setIsImport(true);
    // setTimeout(() => {
    // setIsImport(false);
    // }, 1000);
    // }, []);

    const handleImportItems = (data: any[]) => {
        // 导入的数据不要请求，isImport防止初始请求
        setIsImport(true);
        onSetImport?.(data);
        setShowImportModal(false);
        setTimeout(() => {
            setIsImport(false);
        }, 1000);
    };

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
                        // const status = editRow[record.key as any]
                        const endRemove = () => {
                            if (fieldsData?.length > 1) {
                                remove(index)
                            } else {
                                message.error('至少要有一条数据')
                            }
                        }
                        return <Space size={'small'}>
                            <Typography.Link
                                type={'danger'}
                                onClick={() => { endRemove() }}>
                                {'移除'}
                            </Typography.Link>


                        </Space>
                    }
                },
                {
                    width: 80,
                    title: '无编码',
                    dataIndex: 'noCode',
                    render: (_, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "noCode"]}
                            >
                                <Checkbox.Group
                                    options={[
                                        { label: '', value: 1 },
                                    ]}
                                    onChange={() => {
                                        form.setFieldValue([TYPE, index, "materialName"], undefined);
                                        form.setFieldValue([TYPE, index, "commodityCode"], undefined);
                                        form.setFieldValue([TYPE, index, "model"], undefined);
                                        form.setFieldValue([TYPE, index, "purchaseCode"], undefined);
                                        form.setFieldValue([TYPE, index, "qty"], undefined);
                                        form.setFieldValue([TYPE, index, "unit"], undefined);
                                    }}
                                />
                            </Form.Item>
                        )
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
                                    // disabled={editRow[record.key as any] ? false : true}
                                    showSearch
                                    fieldNames={{ label: 'name', value: 'id' }}
                                    options={captions?.filter((item => item.name === '专用工具' || item.name === '工程辅材' || item.name === '备品备件'))?.map(item => {
                                        const showListName: Record<number, string> = {
                                            8: '工程辅材',
                                            9: '专用工具',
                                            10: '备品备件'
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
                    title: <div><span style={{ color: 'red' }}>*</span>物料名称</div>,
                    dataIndex: 'materialName',
                    width: 140,
                    render: (value, record, index) => {

                        return (
                            <Form.Item shouldUpdate noStyle>
                                {({ getFieldValue }) => {
                                    const list = getFieldValue(TYPE);
                                    const isShow = list[index]?.noCode?.includes(1);

                                    return isShow ? (
                                        <Form.Item
                                            name={[index, "materialName"]}
                                            rules={[
                                                { required: true, message: "请输入物料名称" },
                                                ({ getFieldValue }) => ({
                                                    validator(_, value) {
                                                        if (!value) return Promise.resolve();

                                                        const values = getFieldValue(TYPE);
                                                        const hasRepeat = values.some(
                                                            (i: any, idx: number) => idx !== index && i.materialName === value
                                                        );

                                                        if (hasRepeat) {
                                                            return Promise.reject("物料名称不能重复");
                                                        }
                                                        return Promise.resolve();
                                                    },
                                                }),
                                            ]}
                                        >
                                            <Input placeholder="请输入" maxLength={100} />
                                        </Form.Item>
                                    ) : (
                                        <Form.Item name={[index, "materialName"]} rules={[{ required: true, message: "请使用有物料名称的物料编码" }]}>
                                            <>{list[index]?.materialName || "--"}</>
                                        </Form.Item>
                                    );
                                }}
                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>商品编码 <span style={{ fontWeight: 'normal' }}>即400编码</span></div>,
                    dataIndex: 'commodityCode',
                    width: 140,
                    render: (value, record, index) => {
                        return (
                            <Form.Item shouldUpdate noStyle>
                                {({ getFieldValue }) => {
                                    const list = getFieldValue(TYPE);
                                    const isShow = !list[index]?.noCode?.includes(1);

                                    return isShow ? (
                                        <div>
                                            <Form.Item
                                                name={[index, "commodityCode"]}
                                                rules={[
                                                    { required: true, message: "请输入" },
                                                    // 规则1：英文数字校验
                                                    {
                                                        validator: async (_, value) => {
                                                            if (!value) return Promise.resolve();
                                                            const reg = /[^a-zA-Z0-9]/g;
                                                            if (reg.test(value)) {
                                                                throw new Error("请输入英文或数字");
                                                            }
                                                        },
                                                    },
                                                    // 规则2：商品编码重复校验
                                                    {
                                                        validator: async (_, value) => {
                                                            if (!value) return Promise.resolve();
                                                            const itemList = getFieldValue(TYPE).filter(
                                                                (i: any, idx: number) => i.commodityCode == value && idx != index
                                                            );
                                                            if (itemList.length > 0) {
                                                                throw new Error("商品编码存在重复");
                                                            }
                                                        },
                                                    },
                                                    // 规则3：关联采购编码 + 重复校验
                                                    ({ getFieldValue }) => ({
                                                        validator(_, value) {
                                                            // 👇 关键：隐藏/空值 直接跳过，不报错
                                                            if (!value || !isShow) return Promise.resolve();

                                                            // 咨询类型=10 跳过
                                                            if (consultType === 10) {
                                                                return Promise.resolve();
                                                            }

                                                            // 关联采购编码判断
                                                            const purchaseCode = getFieldValue([TYPE, index, 'purchaseCode']);
                                                            if (purchaseCode && !value) {
                                                                return Promise.reject('请输入商品编码');
                                                            }

                                                            // 重复判断
                                                            const values = getFieldValue(TYPE);
                                                            const hasRepeat = values.some(
                                                                (i: any, idx: number) => idx !== index && i.commodityCode === value
                                                            );
                                                            if (hasRepeat) {
                                                                return Promise.reject('商品编码重复');
                                                            }

                                                            return Promise.resolve();
                                                        },
                                                    }),
                                                ]}
                                            >
                                                <SearchCode
                                                    isImport={isImport}
                                                    index={index}
                                                    typeee={1}
                                                    onSetModel={(res: object) => onSetModel(index, res)}
                                                />
                                            </Form.Item>

                                            {list[index]?.warningMsg && (
                                                <div style={{ marginTop: 4 }}>
                                                    <InfoCircleOutlined style={{ color: "#F1761C", margin: "0 8px" }} />
                                                    <span style={{ color: "#F1761C" }}>{list[index]?.warningMsg}</span>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <>--</>
                                    );
                                }}
                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div>商品型号</div>,
                    dataIndex: 'model',
                    width: 140,
                    render: (value, record, index) => {
                        return (
                            <Form.Item shouldUpdate >
                                {({ getFieldValue }) => {
                                    const list = getFieldValue(TYPE);
                                    const isShow = list[index]?.noCode?.includes(1)
                                    return <Form.Item
                                        name={[index, "model"]}
                                    // rules={[
                                    //     { required: isShow ? true : false, message: "请输入" },
                                    // ]}
                                    > {isShow ? <>{list[index]?.model || '--'}</> : <>{list[index]?.model || '--'}</>}
                                    </Form.Item>
                                }}

                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>采购编码 <span style={{ fontWeight: 'normal' }}>即998编码</span></div>,
                    dataIndex: 'purchaseCode',
                    width: 140,
                    hidden: consultType === 10,
                    render: (value, record, index) => {
                        return (
                            <Form.Item shouldUpdate noStyle>
                                {({ getFieldValue }) => {
                                    const list = getFieldValue(TYPE);
                                    const isShow = !list[index]?.noCode?.includes(1);

                                    return isShow ? (
                                        <Form.Item
                                            name={[index, "purchaseCode"]}
                                            rules={[
                                                { required: true, message: "请输入采购编码" },
                                                // 规则1：英文数字校验
                                                {
                                                    validator: async (_, value) => {
                                                        if (!value) return Promise.resolve();
                                                        const reg = /[^a-zA-Z0-9]/g;
                                                        if (reg.test(value)) {
                                                            throw new Error("请输入英文或数字");
                                                        }
                                                    },
                                                },
                                                ({ getFieldValue }) => ({
                                                    validator(_, value) {
                                                        // 👇 关键：隐藏时跳过校验
                                                        if (!isShow) return Promise.resolve();

                                                        // 咨询类型10 跳过
                                                        if (consultType === 10) {
                                                            return Promise.resolve();
                                                        }

                                                        // 👇 修复：从 list 取同级字段，绝对能拿到
                                                        const currentRow = list[index] || {};
                                                        const commodityCode = currentRow.commodityCode;

                                                        // 商品编码有值 → 采购编码 必填
                                                        if (commodityCode && !value) {
                                                            return Promise.reject("请输入采购编码");
                                                        }

                                                        // 重复校验
                                                        if (!value) return Promise.resolve();
                                                        const values = getFieldValue(TYPE)
                                                        const hasRepeat = values.some(
                                                            (i: any, idx: number) => idx !== index && i.purchaseCode === value
                                                        );
                                                        if (hasRepeat) {
                                                            return Promise.reject("采购编码重复");
                                                        }

                                                        return Promise.resolve();
                                                    },
                                                }),
                                            ]}
                                        >
                                            <Input placeholder="请输入" maxLength={100} />
                                        </Form.Item>
                                    ) : (
                                        <>--</>
                                    );
                                }}
                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>数量</div>,
                    dataIndex: 'qty',
                    width: 100,
                    render: (value, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "qty"]}
                                rules={[{ required: true, message: "请输入" }]}
                            >
                                <InputNumber
                                    min={0}
                                    max={99999}
                                    controls={false}
                                    precision={0}
                                    placeholder="请输入"
                                />
                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div><span style={{ color: 'red' }}>*</span>单位</div>,
                    dataIndex: 'unit',
                    width: 100,

                    render: (value, record, index) => {
                        return (
                            <Form.Item shouldUpdate noStyle >
                                {({ getFieldValue }) => {
                                    const list = getFieldValue(TYPE);
                                    const isShow = list[index]?.noCode?.includes(1);

                                    // 重点：return 直接返回 带name的表单项，不嵌套！
                                    return isShow ? (
                                        // 内层：真正的表单项，带 name，负责校验 + 收集数据
                                        <Form.Item
                                            name={[index, "unit"]}
                                            rules={[{ required: true, message: "请选择单位" }]}
                                        >
                                            <Select
                                                placeholder="请选择"
                                                options={dict?.map?.consult_commodity_unit}
                                            />
                                        </Form.Item>
                                    ) : (
                                        <Form.Item name={[index, "unit"]} rules={[{ required: true, message: "请使用有单位的物料编码" }]}>
                                            <>{dict?.consult_commodity_unit?.[list[index]?.unit] || list[index]?.unit || '--'}</>
                                        </Form.Item>
                                    );
                                }
                                }
                            </Form.Item>
                            // <Form.Item shouldUpdate>
                            //     {({ getFieldValue }) => {
                            //         const list = getFieldValue(TYPE);
                            //         const isShow = list[index]?.noCode?.includes(1)
                            //         return (
                            //             isShow ? <Form.Item
                            //                 name={[index, "unit"]}
                            //                 rules={[
                            //                     // { required: isShow ? true : false, message: "请输入" },
                            //                     { required: true, message: "请输入" },
                            //                 ]}
                            //             > <Select
                            //                     // disabled={editRow[record.key as any] ? false : true}
                            //                     placeholder="请选择"
                            //                     options={dict?.map?.consult_commodity_unit} />
                            //             </Form.Item> : <>{dict?.consult_commodity_unit?.[list[index]?.unit] || '--'}</>
                            //         )
                            //     }}

                            // </Form.Item>
                        )
                        // return (
                        //     <Form.Item
                        //         name={[index, "unit"]}
                        //         rules={[{ required: true, message: "请选择" }]}
                        //     >
                        //         <Select
                        //             // disabled={editRow[record.key as any] ? false : true}
                        //             placeholder="请选择"
                        //             options={dict?.map?.consult_commodity_unit} />
                        //     </Form.Item>
                        // )
                    }
                },
                {
                    title: <div>指定品牌/厂家</div>,
                    dataIndex: 'specifiedBrand',
                    width: 120,
                    render: (value, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "specifiedBrand"]}
                            // rules={[{ required: true, message: "请输入" }]}
                            >
                                <Input placeholder="请输入" max={100} />
                            </Form.Item>
                        )
                    }
                },
                {
                    title: <div>采购品牌/厂家</div>,
                    dataIndex: 'purchaseBrand',
                    width: 120,
                    render: (value, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "purchaseBrand"]}
                            // rules={[{ required: true, message: "请输入" }]}
                            >
                                <Input placeholder="请输入" max={100} />
                            </Form.Item>
                        )
                    }
                },
                {
                    title: '主要参数',
                    dataIndex: 'mainParams',
                    hidden: consultType !== 10,
                    width: 120,
                    render: (value, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "mainParams"]}
                            >
                                <Input placeholder="请输入" max={100} />
                            </Form.Item>
                        )
                    }
                },
                {
                    title: '产地',
                    dataIndex: 'originPlace',
                    hidden: consultType !== 10,
                    width: 120,
                    render: (value, record, index) => {
                        return (
                            <Form.Item
                                name={[index, "originPlace"]}
                            >
                                <Input placeholder="请输入" max={100} />
                            </Form.Item>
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
                    width: 80,
                    title: '无编码',
                    dataIndex: 'noCode',
                    render: (value) => {
                        // return value === 1 ? '是' : '否'
                        // const endValue = value === 1 ? [1] : undefined
                        return <Checkbox.Group
                            disabled
                            value={value}
                            options={[
                                { label: '', value: 1 },
                            ]}
                        />
                    }
                },
                {
                    title: '商品品类',
                    dataIndex: 'categoryPathName',
                    width: 240,
                    render: value => value ? value : '--'
                },
                {
                    title: '物料名称',
                    dataIndex: 'materialName',
                    width: 120,
                    render: value => value ? value : '--'
                },
                {
                    title: <div>商品编码 <span style={{ fontWeight: 'normal' }}>即400编码</span></div>,
                    dataIndex: 'commodityCode',
                    width: 140,
                    render: value => value ? value : '--'
                },
                {
                    title: '商品型号',
                    dataIndex: 'model',
                    width: 140,
                    render: value => value ? value : '--'
                },
                {
                    title: <div>采购编码 <span style={{ fontWeight: 'normal' }}>即998编码</span></div>,
                    dataIndex: 'purchaseCode',
                    width: 140,
                    hidden: consultType === 10,
                    render: value => value ? value : '--'
                },
                {
                    title: '数量',
                    dataIndex: 'qty',
                    width: 100,
                    render: value => value ? value : '--'
                },
                {
                    title: '单位',
                    dataIndex: 'unit',
                    width: 100,
                    render: (value, record) => {
                        return dict?.consult_commodity_unit?.[value] || value || '--'
                    }
                },
                {
                    title: '指定品牌/厂家',
                    dataIndex: 'specifiedBrand',
                    width: 120,
                    render: value => value ? value : '--'
                },
                {
                    title: '采购品牌/厂家',
                    dataIndex: 'purchaseBrand',
                    width: 120,
                    render: value => value ? value : '--'
                },
                {
                    title: '主要参数',
                    dataIndex: 'mainParams',
                    hidden: consultType !== 10,
                    width: 120,
                    render: value => value ? value : '--'
                },
                {
                    title: '产地',
                    dataIndex: 'originPlace',
                    hidden: consultType !== 10,
                    width: 120,
                    render: value => value ? value : '--'
                },
            ]
    }

    return (
        <Form form={form}>
            <Form.List name={'materialDetailList'}>
                {(fields, { add, remove }) => {
                    const addList = () => {
                        const key = Math.random()
                        const categoryNameMap: Record<number, string> = {
                            8: '工程辅材',
                            9: '专用工具',
                            10: '备品备件'
                        }
                        add({
                            key,
                            categoryId: captions && findPathByName(captions, categoryNameMap[consultType as number] || '专用工具')
                        })
                        // setEditRow((prev: any) => ({
                        //     ...prev,
                        //     [key]: true
                        // }))
                    }
                    const fieldsData: ExpandedDataType[] | undefined = form.getFieldValue(TYPE);
                    return (
                        <>
                            <div>
                                <Table
                                    rowKey={(record: ExpandedDataType) =>
                                        `${record.key}+${record.commodityCode}+${record.materialName}+${record.qty}`
                                    }
                                    columns={columns({ remove: remove, fieldsData })}
                                    dataSource={fieldsData}
                                    pagination={false}
                                    scroll={{ x: 1900 }}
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
                                        {
                                            consultType === 10 && <Button type="link" onClick={() => setShowImportModal(true)}>
                                                导入
                                            </Button>
                                        }
                                    </div>
                                )}
                                {showImportModal && (
                                    <ImportModal
                                        visible={showImportModal}
                                        title={"咨询物料明细"}
                                        hasTip={true}
                                        // template={{
                                        //     api: getMaterialImportFileTemplate,
                                        //     name: "商用工具-核价物料明细-导入模板",
                                        // }}
                                        columns={[]}
                                        uploadConfig={{
                                            accept: ".xlsx",
                                            postName: "file",
                                            max: 1,
                                            importFile: uploadMaterialImportFileTool,
                                        }}
                                        handleFile={getMaterialImportSuccessDataTool}
                                        getSuccessData={(data) => handleImportItems(data)}
                                        downloadFailedFile={downloadFailRecordTool}
                                        onClose={() => setShowImportModal(false)}
                                        maxSize={100}
                                        downloadFailedFileName={
                                            "商用工具-咨询物料明细-导入失败原因说明"
                                        }
                                    />
                                )}
                            </div>
                        </>
                    )
                }}
            </Form.List>
        </Form>
    )
}