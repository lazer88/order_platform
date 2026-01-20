import { Button, ColumnsType, Flex, Popconfirm, Radio, RangePickerProps, Space, Typography } from "@shared/deps/antd"
import { ITableItem } from "./interface"
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from "@shared/deps/dayjs"
import { DictHandler } from '@/utils'
import { PARTICIPATIONMODEMAP, processList } from "../consult/consult-order/futures/config"
import { optionView } from "../consult-hvac/config"
export const dict = await DictHandler('finance_forecast_quotation_status,commodity_product_line_value,finance_forecast_quotation_contract_option,finance_forecast_quotation_region_scope_config,finance_forecast_quotation_extension_application_status,finance_forecast_quotation_scene_type,contract_terms_type,contract_performance_clause_settlement_method,finance_forecast_quotation_extension_application_extension_mode', { valueToNumber: true })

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

export const delayApplySchema = {
        type: 'object',
        column: 3,
        labelWidth: 140,
        colon: true,
        displayType: 'row',
        properties: {
            opptyProjectId: {
                type: 'string',
                widget: 'titleBar',
                readOnlyWidget: 'titleBar',
                span: 24,
                props: {
                    label: '基本信息'
                }
            },
            applicantName: {
                type: 'string',
                title: '申请人',
                widget: 'html',
            },
            applicationTime: {
                title: '申请时间',
                widget: 'html',
            },
            opptyProject: {
                type: 'string',
                widget: 'titleBar',
                readOnlyWidget: 'titleBar',
                span: 24,
                props: {
                    label: '申请信息'
                }
            },
            extensionMode: {
                title: '延期方式',
                widget: 'optionView',
                props: {
                    options: dict?.finance_forecast_quotation_extension_application_extension_mode
                },
            },
            extensionDays: {
                title: '延期时间(天)',
                widget: 'html',
            },
            endTimeBeforeExtension: {
                title: '延期前有效期',
                widget: 'html',
            },
            applicationReason: {
                title: '申请原因',
                widget: 'html',
                span: 24,
            },
            contractFileVO: {
                title: '补充合同',
                widget: 'html',
                span: 24,
            },
        }
    }
