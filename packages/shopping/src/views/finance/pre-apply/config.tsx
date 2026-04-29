import { DictHandler, showStringByLength } from "@/utils/common"
import { ColumnsType, Form, Input, InputNumber, RangePickerProps, Select, Tooltip, Typography } from "@shared/deps/antd"
import dayjs from "dayjs"
import { lodashToFixed } from "../price-apply/components/const"
import ConsultSelect from "./create/components/consult-select"
import { isNumber, round } from "@shared/deps/lodash"
import { useEffect } from "@shared/deps/react"
import { REG_EXP } from "@/const"
export const dict = await DictHandler('finance_forecast_quotation_status,commodity_product_line_value,finance_forecast_quotation_contract_option,finance_forecast_quotation_region_scope_config,finance_forecast_quotation_extension_application_status,finance_forecast_quotation_scene_type,contract_terms_type,contract_performance_clause_settlement_method', { valueToNumber: true })
const disabledDate: RangePickerProps['disabledDate'] = current => {
    return current && current < dayjs().subtract(1, 'days').endOf('day')
}

export enum EXPORT_TYPE {
	PART = 2,
	ALL = 3
}

export const EXPORT_TYPE_MAP = {
	[EXPORT_TYPE.PART]: '已选择',
	[EXPORT_TYPE.ALL]: '全部'
}

const UpdateNum = ({ value, onChange, num }: { value?: number; onChange?: (e: string) => void; num:string}) => {
    useEffect(() => {onChange?.(num)}, [num])
    return <span>{num}</span>
}
const getNum = (num_1: number | string, num_2: number | string) => num_1 && num_2 ? lodashToFixed(Number(num_1) * Number(num_2)) : '--';
export const commodityListColumns: (param: any) => ColumnsType<any> = ({ delFn, hasExecutorUnitPrice, sceneType }) =>
    [{
        title: '序号',
        dataIndex: 'index',
        width: 80,
        render: (_, record, index) => index + 1
    }, {
        title: '操作',
        dataIndex: 'operate',
        width: 120,
        render: (_, record, index) => <>
            <Typography.Link type="danger" onClick={() => delFn?.(index)}>
                删除
            </Typography.Link>
            <Form.Item
                name={[index, 'commoditySource']}
                hidden
                initialValue={1}
            >
                <Input style={{ visibility: 'hidden' }} />
            </Form.Item>
        </>
    },
    ...sceneType == 1 ? [{
        title: '关联咨询单',
        width: 120,
        dataIndex: 'consultItemCode',
        render: (_: string) => _ || '--'
    }] : [],
    {
        dataIndex: 'commodityModel',
        title: '商品型号',
        width: 260,
    },
    {
        dataIndex: 'commodityCode',
        title: '商品编码',
        width: 160,
        render: (_) => _ || '--'
    }, {
        dataIndex: 'displayName',
        title: '规格',
        width: 120,
        render: (_, record) => {
            let tit = ''
            const list = record.propertyList || record.propertyPairVOList
            list?.map(
                (i: { propertyName: string; propertyValue: string, value: number }, index: number) => {
                    tit += list?.[index + 1]
                        ? `${i.propertyName} : ${i.propertyValue || i.value},`
                        : `${i.propertyName} : ${i.propertyValue || i.value}`
                }
            )
            return list?.length > 0 ? (
                <Tooltip
                    placement="topLeft"
                    title={
                        <div style={{ padding: '12px' }}>
                            <div>{record.displayName}</div>
                            <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                            <div>{tit}</div>
                        </div>
                    }
                    color="#fff"
                    styles={{
                        root: { minWidth: 300, maxWidth: '450px' },
                        body: { color: '#333' }
                    }}
                >
                    {record.displayName?.length > 12
                        ? `${record.displayName.slice(0, 12)}...`
                        : record.displayName}
                </Tooltip>
            ) : (
                showStringByLength(_, 12,'--')
            )
        }

    }, {
        dataIndex: 'productionCode',
        title: '生产用编码',
        width: 120,
        render: (_) => _ || '--'
    },
    {
        dataIndex: 'unit',
        title: '单位',
        width: 120,
    },
    {
        dataIndex: 'attribute',
        title: '是否标品',
        width: 120,
        render: (_) => {
            return <span style={{ color: _ == 1 ? '#503FA6' : '#F1761C', fontWeight: 'bold' }}>
                {_ == 1 ? '标品' :_ == 2 ? '非标品': '--'}
            </span>
        } 
    },
    {
        dataIndex: 'isCustomizable',
        title: '是否定制',
        width: 120,
        render: (_, record) => record.commoditySource == 1 ? '非定制' : '定制'
    },
    {
        dataIndex: 'inquiryId',
        title: '询价单号',
        width: 210,
        render: (_, record, index) => {
            return <Form.Item shouldUpdate>
                <Form.Item name={[index, 'inquiryItemId']} rules={[{ required: false, message: '请选择' }]}>
                    <ConsultSelect
                        isCustomize={record.commoditySource == 1 ? 0 : 1}
                        model={record.commodityModel}
                        commodityId={record.commodityId}
                        commodityProductionId={record.productionCodeId}
                    />
                </Form.Item>
            </Form.Item>
        }

    },
    {
        dataIndex: 'applicationUnitPrice',
        title: (<span>
            <span style={{ color: 'red' }}>*</span>申请单价(元)
        </span>
        ),
        width: 180,
        render: (_, record, index) => {
            return (
                <Form.Item name={[index, 'applicationUnitPrice']} rules={[{ required: true, message: '请输入申请单价(元)' }]}>
                    <InputNumber min={0.01} max={99999999.99} controls={false} precision={2} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        dataIndex: 'applicationQuantity',
        title: (<span>
            <span style={{ color: 'red' }}>*</span>申请数量
        </span>
        ),
        width: 180,
        render: (_, record, index) => {
            return (
                <Form.Item name={[index, 'applicationQuantity']} rules={[{ required: true, message: '请输入申请数量' }]}>
                    <InputNumber min={1} max={99999} controls={false} precision={0} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        dataIndex: 'applyTotalAmount',
        title: '申请总额(元)',
        width: 180,
        render: (_, record, index) => {
            return <Form.Item shouldUpdate={(prevValues, curValues) => {
                const prevItem = prevValues.priceList?.[index];
                const curItem = curValues.priceList?.[index];
                return prevItem?.applicationQuantity !== curItem?.applicationQuantity || 
                    prevItem?.applicationUnitPrice !== curItem?.applicationUnitPrice
            }}>
                {({ getFieldValue, setFieldValue }) => {
                    const item = getFieldValue('priceList')?.[index]
                    const num = getNum(item?.applicationUnitPrice, item?.applicationQuantity)
                    // setFieldValue(['priceList', index, 'applyTotalAmount'], num)
                    return num
                }}
            </Form.Item>
        }

    }, {
        title: '浮动点位(基于基准价)',
        dataIndex: 'standardPrice',
        render: (_, record, index) => {
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue('priceList')?.[index]
                    const num = _ && item?.applicationUnitPrice ? ((Number(item.applicationUnitPrice) - Number(_)) / Number(_)) * 100 : '--'
                    return !record.isCustomizable && record.standardPrice
                                        ? isNumber(num)
                                            ? `${round(num, 2).toFixed(2)}%(${record.standardPrice})`
                                            : `--(${record.standardPrice})`
                                        : '--'
                }}
            </Form.Item>
        }
    },
...hasExecutorUnitPrice && sceneType == 1 ?  [{
        title: (<span>
            <span style={{ color: 'red' }}>*</span>执行方单价(元)
        </span>
        ),
        dataIndex: 'executorUnitPrice',
        render: (_: number, record: any, index: number) => {
            return (
                <Form.Item name={[index, 'executorUnitPrice']} rules={[{ required: true, message: '请输入执行方单价(元)' }]}>
                    <InputNumber min={0.01} max={99999999.99} controls={false} precision={2} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        title: '执行方总额(元)',
        dataIndex: 'executorTotalAmount',
        render: (_: number, record: any, index: number) => {
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                const item = getFieldValue('priceList')?.[index]
                    const num = getNum(item?.executorUnitPrice, item?.applicationQuantity)
                    return num
                }}
            </Form.Item>
        }

    }] : [],
    ...sceneType == 1 ? [{
        title: (<span>
            <span style={{ color: 'red' }}>*</span>合同单价(元)
        </span>
        ),
        dataIndex: 'contractUnitPrice',
        render: (_: number, record: any, index: number) => {
            return (
                <Form.Item name={[index, 'contractUnitPrice']} rules={[{ required: true, message: '请输入合同单价(元)' }]}>
                    <InputNumber min={0.01} max={99999999.99} controls={false} precision={2} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        title: '合同总额(元)',
        dataIndex: 'contractTotalAmount',
        render: (_: number, record: any, index: number) => {
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue('priceList')?.[index]
                    const num = getNum(item?.contractUnitPrice, item?.applicationQuantity)
                    return num
                }}
            </Form.Item>
        }
    }] : [],
    {
        title: '相近机型型号',
        width: 200,
        dataIndex: 'similarModel',
        render: (_, record, index) => {
            return (
                <Form.Item name={[index, 'similarModel']}
                    rules={[{ required: false, message: '请输入相近机型型号' }, {
                        validator: async (_: any, value: string) => {
										if (value && (!REG_EXP[7].test(value))) {
											throw new Error('请输入中英文、数字、标点符号、特殊符号')
										}
									}
                    }]}>
                    <Input placeholder="请输入" />
                </Form.Item>
            )
        }
    },

    {
        title: '相近机型编码',
        dataIndex: 'similarCode',
        width: 200,
        render: (_, record, index) => {
            return (
                <Form.Item name={[index, 'similarCode']}
                    rules={[{ required: false, message: '请输入相近机型编码' }, {
                        validator: async (_: any, value: string) => {
                            const reg = /[^a-zA-Z0-9]/g
										if (value && (reg.test(value) || /\s+/g.test(value))) {
											throw new Error('请输入英文、数字')
										}
									}
                    }]}>
                    <Input placeholder="请输入" />
                </Form.Item>
            )
        }
    }]
export const schema = (customImportButton: any) => ({
    type: 'object',
    column: 3,
    labelWidth: 140,
    colon: false,
    displayType: 'row',
    properties: {
        // opptyProjectId1: {
        //     type: 'string',
        //     widget: 'titleBar',
        //     readOnlyWidget: 'titleBar',
        //     span: 24,
        //     props: {
        //         label: '基本信息'
        //     }
        // },
        // createdByName: {
        //     title: '创建人',
        //     type: 'string',
            
        //     widget: 'html',
        // },
        // applicantName: {
        //     title: '申请方',
        //     type: 'string',
        //     widget: 'html',
        // },
        // receiverCompanyName: {
        //     title: '受理方',
        //     type: 'string',
        //     widget: 'html',
        // },
        opptyProjectId: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '申请信息'
            }
        },
        priceCode: {
            title: '价格编号',
            type: 'string',
            widget: 'input',
            placeholder: '请输入价格编号',
            required: true,
            // rules: [{ required: true, message: '请输入价格编号' }, ...CN_RULES_BOOLEAN],
            props: {
                maxLength: 20
            }
        },
        estimateDeliveryTime: {
            title: '预计提货时间',
            type: 'string',
            widget: 'datePicker',
            props: {
                disabledDate: disabledDate
            },
            required: true
        },
        correspondingBusinessDeptId: {
            title: '业务科室',
            type: 'number',
            required: `{{formData.sceneType == 2 }}`,
            widget: 'treeSelect',
            disabled: `{{formData.sceneType == 1}}`,
            placeholder: '请选择',
            props: {
                treeNodeFilterProp: 'name',
                showSearch: true,
                maxTagCount: 1,
                fieldNames: {
                    label: 'name',
                    value: 'id',
                    children: 'children'
                }
            }
        },
        sceneType: {
            title: '场景类型',
            type: 'number',
            widget: 'select',
            required: true,
            props: {
                options: dict.finance_forecast_quotation_scene_type
            }
        },
        blank: {
            title: '',
            span: 16,
            hidden: '{{formData.sceneType != 1}}',
            widget: 'blank'
        },
        isSpecialApproval:{
            title: '申请特批',
            type: 'number',
            widget: 'select',
            required: true,
            hidden: true,
            props: {
                options: [{label: '是', value:1},{label: '否',value:0}]
            }    
        },
        specialApprovalFile: {
            title: '特批说明',
            type: 'object',
            widget: 'fileSelect',
            required: true,
            hidden: `{{formData.isSpecialApproval !== 1}}`,
            props: {
                maxCount: 1,
                assistant: true
            }
        },
        projectName: {
            title: '关联项目',
            hidden: `{{formData.sceneType !== 1}}`,
            type: 'number',
            required: true,
            widget: 'InputRender'
        },
        contractOption: {
            title: '合同信息',
            type: 'number',
            widget: 'radioHasReset',
            hidden: `{{formData.sceneType !== 1}}`,
            props: {
                options: dict.finance_forecast_quotation_contract_option
            }
        },
        contractId: {
            title: '关联合同',
            widget: 'select',
            type: 'number',
            required: true,
            placeholder: '请选择',
            hidden: `{{formData.contractOption !== 1}}`,
            props: {
                fieldNames: {
                    label: 'contractName',
                    value: 'id',
                },
            }
        },
        relateContractUpload: {
            title: '上传合同',
            widget: 'fileSelect',
            type: 'object',
            required: true,
            hidden: `{{formData.contractOption !== 2}}`,
            props: {
                maxCount: 1,
                assistant: true
            }
        },
        explainFile: {
            title: '上传说明',
            widget: 'fileSelect',
            type: 'object',
            required: true,
            hidden: `{{formData.contractOption !== 3}}`,
            props: {
                maxCount: 1,
                assistant: true
            }
        },
        applicationReason: {
            title: '申请原因',
            widget: 'textArea',
            type: 'number',
            required: true,
            span: 24,
            placeholder: '请输入申请原因，包含但不限于项目基本信息、关系运作情况、竞争品牌相关信息、优惠原因（800字符内）',
            props: {
                maxLength: 800
            }
        },
        attachmentFileList: {
            title: '附件',
            widget: 'fileSelect',
            props: {
                assistant: true,
                multiple: true,
            }
        },
        titleBar2: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            hidden: `{{formData.sceneType !== 1}}`,
            props: {
                label: '项目信息'
            }
        },
        projectInfo: {
            type: 'object',
            hidden: `{{formData.sceneType !== 1}}`,
            properties: {
                customerName: {
                    type: 'string',
                    title: '客户名称',
                    widget: 'html',
                    hidden: `{{formData.sceneType !== 1}}`,
                },
                isStrategicHeadquartersCustomer: {
                    title: '总部签订战略客户',
                    type: 'number',
                    placeholder: '请选择',
                    widget: 'select',
                    required: true,
                    hidden: `{{formData.sceneType !== 1}}`,
                    props: {
                        options: [{ label: '是', value: 1 }, { label: '否', value: 0 }]
                    }
                },
                blank: {
                    title: '',
                    span: 8,
                    widget: 'blank'
                },
                engineeringContractTotalCost: {
                    title: '工程合同总造价(元)',
                    type: 'number',
                    widget: 'inputNumber',
                    placeholder: '请输入',
                    hidden: `{{formData.sceneType !== 1}}`,
                    min: 0.01,
                    max: 999999999999.99,
                    props: {
                        min: 0.01,
                        max: 999999999999.99,
                        precision: 2
                    }
                },
                bidTotalPrice: {
                    title: '投标总价(元)',
                    type: 'number',
                    widget: 'inputNumber',
                    placeholder: '请输入',
                    hidden: `{{formData.sceneType !== 1}}`,
                    min: 0.01,
                    max: 999999999999.99,
                    props: {
                        min: 0.01,
                        max: 999999999999.99,
                        precision: 2
                    }
                },
                installationFee: {
                    title: '安装费(元)',
                    type: 'number',
                    widget: 'inputNumber',
                    placeholder: '请输入',
                    hidden: `{{formData.sceneType !== 1}}`,
                    min: 0.01,
                    max: 999999999999.99,
                    props: {
                        min: 0.01,
                        max: 999999999999.99,
                        precision: 2
                    }
                },
                paymentTermList: {
                    title: '付款条件',
                    widget: 'enhancedTableList',
                    span: 24,
                    hidden: `{{formData.sceneType !== 1}}`,
                    items: {
                        type: 'array',
                        properties: {
                            termType: {
                                title: '条款',
                                widget: 'termSelect',
                                type: 'string',
                                options: dict.contract_terms_type,
                                required: true,
                            },
                            ratio: {
                                title: '比例(%)',
                                widget: 'number',
                                type: 'number',
                                required: true,
                                min: 0.01,
                                max: 100,
                                precision: 2
                            },
                            settlementMethod: {
                                title: '结算方式',
                                widget: 'select',
                                options: dict.contract_performance_clause_settlement_method?.map(o => ({...o,value: o.value.toString()})),
                                type: 'string',
                                required: true,
                            },
                        },
                    },
                    props: {
                        rowKey: 'key',
                        addBtnName: '添加',
                        deleteConfirm: false,
                        showImport: false,
                    }
                },
            }
        },
        titleBar3: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            hidden: `{{formData.sceneType == 1}}`,
            props: {
                label: '执行区域'
            }
        },
        regionScopeConfig: {
            title: '区域范围',
            widget: 'radio',
            type: 'number',
            required: true,
            hidden: `{{formData.sceneType == 1}}`,
            disabled: true,
            default: 2,
            props: {
                options: dict.finance_forecast_quotation_region_scope_config
            }
        },
        channelIdList: {
            widget: 'enhancedTableList',
            span: 24,
            hidden: `{{formData.sceneType == 1}}`,
            items: {
                type: 'array',
                properties: {
                    commercialAreaLocation: {
                        title: '商用区域所在地',
                        widget: 'html',
                        type: 'string',
                    },
                    name: {
                        title: '客户名称',
                        widget: 'html',
                        type: 'string',
                    },
                }
            },
            props: {
                rowKey: 'id',
                querySchema: {
                    name: {
                        type: 'string',
                        title: '客户名称',
                        max: 100,
                        placeholder: '请输入客户名称'
                    },
                },
                showImport: false,
                showBatchDelete: true,
                toolbarRenderer: ({ dataSource }: any) => {
                    return customImportButton(dataSource)
                }
            }
        },
        priceList: {
            type: 'array',
            widget: 'commodityList',
            span: 24,
        },
    }
})
export const opptyListColumns = (dict: any) => [
	{
		title: '序号',
		render: (_: number, record: any, index: number) => index + 1
	},
	{
		width: 250,
		title: '项目名称',
        dataIndex: 'name',
        render: (_: string) => showStringByLength(_, 12)
	},
	{
		title: '项目编号',
		dataIndex: 'projectCode'
	},
	{
		title: '项目类型',
		dataIndex: 'projectType',
		render: (_: number) => dict['oppty_project_type']?.[_]
	},
	{
		title: '项目状态',
		dataIndex: 'projectStatus',
		render: (_: number) =><span style={{fontWeight: 600, color: _ == 4?'#503FA6':'#45AF2E'}}> {dict['oppty_project_status']?.[_]}</span>
    },
    {
        title: '业务科室',
        dataIndex: 'businessDepartment',
        render: (_: string) => _||'--'
    }
]