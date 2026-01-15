import { Button, ColumnsType, Flex, Popconfirm, Radio, RangePickerProps, Space, Typography } from "@shared/deps/antd"
import { ITableItem } from "./interface"
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from "@shared/deps/dayjs"
import { DictHandler } from '@/utils'
import { PARTICIPATIONMODEMAP, processList } from "../consult/consult-order/futures/config"
import { optionView } from "../consult-hvac/config"
export const dict = await DictHandler('finance_forecast_quotation_status,commodity_product_line_value,finance_forecast_quotation_contract_option,finance_forecast_quotation_region_scope_config,finance_forecast_quotation_extension_application_status,finance_forecast_quotation_scene_type,contract_terms_type,contract_performance_clause_settlement_method', { valueToNumber: true })

export const preApplyTableColumn: (type: string, actionListConf: any) => ColumnsType<ITableItem> = (type, actionListConf) => [
    {
        title: '序号',
        width: 80,
        dataIndex: 'id',
        fixed: true,
        render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
    }, {
        title: '操作',
        width: 200,
        fixed: true,
        render: (_, record) => (
            <Space>
                {record.statusActionList?.map(o => {
                    const item: any = Object.values(actionListConf).find((i: any) => i.title == o)
                    return (
                        <AuthWrapper permissionId={type == 'shopping'? `/finance/pre-apply/${item?.permission}`:`/finance/pre-apply-management/${type}/${item?.permission}`}>
                                <Typography.Link
                                    onClick={() => item?.func(record.id, record)}
                                >
                                    {item?.title}
                                </Typography.Link>
                        </AuthWrapper>
                    )
                })}
            </Space>
        )
    }, {
        title: '状态',
        dataIndex: 'status',
        render: (val, record) => {
            const obj: { [key: number]: string } = {
                21: '#F3B617', // 待提交
                124: '#F3B617', //待接单
                90: '#45AF2E', // 已完结
                23: '#F03C3C', // 已驳回
                165: '#503FA6', // 答复中
                130: '#503FA6', // 已接单
                // 90: '#B0AEB9' //已完结
            }
            const todo = record.processInstanceName
            return (
                <div>
                    <span style={{ color: obj[val], fontWeight: 600 }}>
                        {dict?.finance_forecast_quotation_status?.find((o: any) => o.value == val)?.label}
                    </span>
                    {(val == 165 || val == 130) && todo && (
                        <div style={{ fontSize: '12px', color: 'rgb(102, 102, 102)' }}>
                            ({todo})
                        </div>
                    )}
                </div>
            )
        }
    }, {
        title: '产品线',
        dataIndex: 'productLineValue',
        render: (_)=> optionView({value: _, options: dict.commodity_product_line_value})
    }, {
        title: '预报单号',
        dataIndex: 'code'
    }, {
        title: '价格编号',
        dataIndex: 'priceCode'
    },
    ...['shopping', 'pre-apply'].includes(type) ? [
        {
            title: '允许延期',
            dataIndex: 'isExtendable',
            render: (value: number) => {
                return <span>{value == 1 ? '是': '否'}</span>
            }
        }, {
            title: '延期申请',
            dataIndex: 'extensionApplicationStatus',
            render: (_: number, record: any) => {
                return <>{optionView({ value: _, options: dict.finance_forecast_quotation_extension_application_status })}已延期{record.extendTimes }次</>
            }
        }, type =='pre-apply' ? {}:{
            title: '变更状态',
            dataIndex: 'changeApplyStatus',
            render: (_: number)=> optionView({value: _, options: dict.commodity_product_line_value})
        }, {
            title: '是否完结',
            dataIndex: 'isFinished',
            render: (value: number) => {
                return <span>{value == 1 ? '是': '否'}</span>
            }
        }] : [{
            title:'版本号'
        }],
    {
        title: '特批',
        dataIndex: 'isSpecialApproval',
        render: (value: number) => {
                return <span>{value == 1 ? '是': '否'}</span>
            }
    }, {
        title: '场景类型',
        dataIndex: 'sceneType',
        render: (_)=> optionView({value: _, options: dict.finance_forecast_quotation_scene_type})
    }, {
        title: '项目编号',
        dataIndex: 'projectCode',
    }, {
        title: '项目名称',
        dataIndex: 'projectName',
    }, {
        title: '申请方',
        dataIndex: 'applicantName',
    }, {
        title: '申请时间',
        dataIndex: 'applicationTime',
        render: (value) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
        }
    },
    ...['shopping', 'pre-apply'].includes(type) ? [{
        title: '开始时间',
        dataIndex: 'startTime',
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
        }
    }, {
        title: '结束时间',
        dataIndex: 'endTime',
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
        }
    }, {
        title: '所属人',
        dataIndex: 'ownerName'
    }, {
        title: '所属组织',
        dataIndex: 'ownerOrgName'
        },
        type =='shopping' ? {
        title: '创建时间',
        dataIndex: 'createdTime',
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
        }
    }: {}]: []
]
export const dalayApplyTableColumn: (actionListConf: any) => ColumnsType<ITableItem> = (actionListConf) => [{
        title: '序号',
        width: 80,
        dataIndex: 'id',
        fixed: true,
        render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
    }, {
        title: '操作',
        width: 200,
        fixed: true,
        render: (_, record) => (
            <Space>
                {record.statusActionList?.map(o => {
                    const item: any = Object.values(actionListConf).find((i: any) => i.title == o)
                    return (
                        <AuthWrapper permissionId={`/consult/consult-hvac/${item?.permission}`}>
                                <Typography.Link
                                    onClick={() => item?.func(record.id, record)}
                                >
                                    {item?.title}
                                </Typography.Link>
                        </AuthWrapper>
                    )
                })}
            </Space>
        )
    }, {
        title: '状态',
        dataIndex: 'status',
        render: (val, record) => {
            const obj: { [key: number]: string } = {
                21: '#F3B617', // 待提交
                124: '#F3B617', //待接单
                90: '#45AF2E', // 已完结
                23: '#F03C3C', // 已驳回
                165: '#503FA6', // 答复中
                130: '#503FA6', // 已接单
                // 90: '#B0AEB9' //已完结
            }
            const todo = record.processInstanceName
            return (
                <div>
                    <span style={{ color: obj[val], fontWeight: 600 }}>
                        {dict?.finance_forecast_quotation_status?.find((o: any) => o.value == val)?.label}
                    </span>
                    {(val == 165 || val == 130) && todo && (
                        <div style={{ fontSize: '12px', color: 'rgb(102, 102, 102)' }}>
                            ({todo})
                        </div>
                    )}
                </div>
            )
        }
    }, {
        title: '延期方式',
        width: 180,
    dataIndex: 'id',
    render: (_) => { }
    }, {
        title: '延期信息',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '申请原因',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '补充合同',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '申请人',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '申请时间',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '预报单号',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '价格编号',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '批复日期',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '延期前有效期',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '已延期次数',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '场景类型',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '申请方',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '项目编号',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '项目名称',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '战略项目编号',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }, {
        title: '战略项目名称',
        width: 180,
        dataIndex: 'id',
        render: (_) => { }
    }]
const disabledDate: RangePickerProps['disabledDate'] = current => {
    return current && current < dayjs().subtract(1, 'days').endOf('day')
}
export const formInputList = (ifChange: boolean) => ({
    statusList: {
        title: '状态',
        placeholder: '请选择',
        widget: 'select',
        props: {
            mode: 'multiple',
            options: dict.finance_forecast_quotation_status
        }
    },
    codeAllLike: {
        type: 'string',
        title: '预报单号',
        placeholder: '请输入预报单号',
        widget: 'input',
        props: {
            maxLength: 100
        }
    },
    priceCodeAllLike: {
        type: 'string',
        title: '价格编号',
        placeholder: '请输入价格编号',
        widget: 'input',
        props: {
            maxLength: 100
        }
    },
    isSpecialApproval: {
        title: '是否特批',
        placeholder: '请选择',
        widget: 'select',
        props: {
            options: [{label: '是', value:1}, {label: '否', value:0}]
        }
    },
    sceneTypeList: {
        title: '场景类型',
        placeholder: '请选择',
        widget: 'select',
        type: 'number',
        props: {
            mode: 'multiple',
            options: dict.finance_forecast_quotation_scene_type
        }
    },
    applicantNameAllLike: {
        type: 'string',
        title: '申请方',
        placeholder: '请输入申请方',
        widget: 'input',
        props: {
            maxLength: 100
        }
    },
    applyTime: {
        type: 'array',
        title: '申请时间',
        widget: 'dateRangePlus',
        props: {
            allowClear: true,
        }
    },
    applyLi2ke: {
        type: 'string',
        title: '申请人',
        placeholder: '请输入申请人',
        widget: 'input',
        hidden: !ifChange,
        props: {
            maxLength: 100
        }
    },
    startTime: {
        type: 'array',
        title: '开始时间',
        widget: 'dateRangePlus',
        hidden: ifChange,
        props: {
            allowClear: true,
        }
    },
    endTime: {
        type: 'array',
        title: '结束时间',
        widget: 'dateRangePlus',
        hidden: ifChange,
        props: {
            allowClear: true,
        }
    },
    modelAllLike: {
        type: 'string',
        title: '商品型号',
        placeholder: '请输入商品型号',
        hidden: ifChange,
        widget: 'input',
        props: {
            maxLength: 100
        }
    },
    isFinished: {
        title: '是否完结',
        placeholder: '请选择',
        hidden: ifChange,
        widget: 'select',
        props: {
            options: [{label: '是', value:1}, {label: '否', value:0}]
        }
    },
    isExtendable: {
        title: '允许延期',
        placeholder: '请选择',
        hidden: ifChange,
        widget: 'select',
        props: {
            options: [{label: '是', value:1}, {label: '否', value:0}]
        }
    },
    extensionApplicationStatusList: {
        title: '延期申请',
        placeholder: '请选择',
        hidden: ifChange,
        widget: 'select',
        props: {
            mode: 'multiple',
            options: dict.finance_forecast_quotation_extension_application_status
        }
    },
    ownerNameAllLike: {
        type: 'string',
        title: '所属方',
        placeholder: '请输入所属方',
        hidden: ifChange,
        widget: 'input',
        props: {
            maxLength: 100
        }
    },
    projectCodeAllLike: {
        type: 'string',
        title: '项目编号',
        placeholder: '请输入项目编号',
        widget: 'input',
        props: {
            maxLength: 100
        }
    },
    projectNameAllLike: {
        type: 'string',
        title: '项目名称',
        placeholder: '请输入项目名称',
        widget: 'input',
        props: {
            maxLength: 100
        }
    },
})
export const radioHasReset = (props: any) => {
    const { value, onChange } = props
    return <Flex>
        <Radio.Group onChange={onChange}
            value={value}
            options={props.options}></Radio.Group>
        {value && <Typography.Link onClick={() => onChange(undefined)}>重置</Typography.Link>}
    </Flex>
}
export const schema = (customImportButton: any) => ({
    type: 'object',
    column: 3,
    labelWidth: 140,
    colon: true,
    displayType: 'row',
    properties: {
        opptyProjectId1: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '基本信息'
            }
        },
        createdByName: {
            title: '创建人',
            type: 'string',
            widget: 'html',
        },
        applicantName: {
            title: '申请方',
            type: 'string',
            widget: 'html',
        },
        receiverCompanyName: {
            title: '受理方',
            type: 'string',
            widget: 'html',
        },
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
            required: `{{formData.sceneType != '1'}}`,
            widget: `{{formData.sceneType == '1' ? 'html': 'treeSelect' }}`,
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
        relateProject: {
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
            hidden: `{{formData.contractOption !== 1}}`
        },
        relateContractUpload: {
            title: '上传合同',
            widget: 'fileSelect',
            type: 'number',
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
            type: 'number',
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
                assistant: true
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
                    widget: 'select',
                    required: true,
                    hidden: `{{formData.sceneType !== 1}}`,
                    props: {
                        options: [{ label: '是', value: 1},{ label: '否', value: 0}]
                    }
                },
                engineeringContractTotalCost: {
                    title: '工程合同总造价(元)',
                    type: 'number',
                    widget: 'inputNumber',
                    hidden: `{{formData.sceneType !== 1}}`,
                    min: 0.01,
                    max: 999999999999.99,
                    props: {
                        precision: 2
                    }
                },
                bidTotalPrice: {
                    title: '投标总价(元)',
                    type: 'number',
                    widget: 'inputNumber',
                    hidden: `{{formData.sceneType !== 1}}`,
                    min: 0.01,
                    max: 999999999999.99,
                    props: {
                        precision: 2
                    }
                },
                installationFee: {
                    title: '安装费(元)',
                    type: 'number',
                    widget: 'inputNumber',
                    hidden: `{{formData.sceneType !== 1}}`,
                    min: 0.01,
                    max: 999999999999.99,
                    props: {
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
                        widget: 'select',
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
                        options: dict.contract_performance_clause_settlement_method,
                        type: 'string',
                        required: true,
                    },
                }
            },
            props: {
                showImport: false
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
        customerList: {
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
                toolbarRenderer: ({ selectedRowKeys }: any) => {
                    return customImportButton(selectedRowKeys)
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
