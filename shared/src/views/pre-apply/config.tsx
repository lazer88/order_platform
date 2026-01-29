import { Button, ColumnsType, Flex, Popconfirm, Radio, RangePickerProps, Space, Typography } from "@shared/deps/antd"
import { IDelayTableItem, ITableItem } from "./interface"
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from "@shared/deps/dayjs"
import { DictHandler } from '@/utils'
import { optionView } from "../consult-hvac/config"
import { isNumber } from "@shared/deps/lodash"
export const dict = await DictHandler('finance_forecast_quotation_status,finance_forecast_quotation_change_apply_status,commodity_product_line_value,finance_forecast_quotation_contract_option,finance_forecast_quotation_region_scope_config,finance_forecast_quotation_extension_application_status,finance_forecast_quotation_scene_type,contract_terms_type,contract_performance_clause_settlement_method,finance_forecast_quotation_extension_application_extension_mode,finance_forecast_quotation_extension_application_extension_mode', { valueToNumber: true })
export const getPriceStatusColor = (status: number) => {
	const obj: { [key: number]: string } = {
		21: '#F3B617', // 待提交
		22: '#503FA6', // 审批中
		23: '#F03C3C', // 已驳回
		24: '#45AF2E', // 已通过
		33: '#B0AEB9', // 已失效
        39: '#B0AEB9', // 已作废
        67: '#F3B617', // 待启用
		68: '#B0AEB9', // 已禁用
		70: '#45AF2E', // 生效中
        73: '#B0AEB9', // 已取消
        225: '#F3B617' //变更中
	}
	return obj[status]
}
export const preApplyTableColumn: (type: string, actionListConf: any) => ColumnsType<ITableItem> = (type, actionListConf) => [
    {
        title: '序号',
        width: 80,
        dataIndex: 'id',
        fixed: true,
        render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
    }, {
        title: '操作',
        width: 250,
        fixed: true,
        render: (_, record) => (
            <Space>
                {(record.statusActionList || record.actionList)?.map(o => {
                    const item: any = Object.values(actionListConf).find((i: any) => i.title == o)
                    return (
                        <AuthWrapper permissionId={type == 'shopping' ? `/finance/pre-apply/${item?.permission}` : `/finance/pre-apply-management/${type}/${item?.permission}`}>
                            <Typography.Link
                                {...(item?.title === '删除' ? { type: 'danger' } : {})}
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
        width: 150,
        render: (val, record) => {
            const todo = record.processInstanceName
            return (
                <div>
                    <span style={{ color: getPriceStatusColor(val), fontWeight: 600 }}>
                        {(type == 'change-apply' ? dict?.finance_forecast_quotation_change_apply_status :dict?.finance_forecast_quotation_status)?.find((o: any) => o.value == val)?.label}
                    </span>
                    { todo && (
                        <div style={{ fontSize: '12px', color: 'rgb(102, 102, 102)' }}>
                            ({todo})
                        </div>
                    )}
                </div>
            )
        }
    }, {
        title: '产品线',
        width: 150,
        dataIndex: 'productLineValue',
        render: (_) => optionView({ value: _, options: dict.commodity_product_line_value ,filler:'--'})
    }, {
        title: '预报单号',
        dataIndex: 'code',
        width: 170,
    }, {
        title: '价格编号',
        width: 180,
        dataIndex: 'priceCode',
        render: (_, record) => {
            return type == 'change-apply' ? <Typography.Link onClick={() => actionListConf.view.func(record.forecastQuotationId, { id: record.forecastQuotationId },'pre-apply',)}>{_ }</Typography.Link> : _
        }
    },
    ...['shopping', 'pre-apply'].includes(type) ? [
        {
            title: '允许延期',
            dataIndex: 'isExtendable',
            width: 150,
            render: (value: number) => {
                return <span>{ isNumber(value) ? value == 1 ? '是' : '否': '--'}</span>
            }
        }, {
            title: '延期申请',
            dataIndex: 'extensionApplicationStatus',
            width: 150,
            render: (_: number, record: any) => {
                return <>{optionView({ value: _, options: dict.finance_forecast_quotation_extension_application_status, filler: '--' })}
                    {record.extendTimes > 0 && <div>已延期{record.extendTimes}次</div>}</>
            }
        },
        ...type == 'pre-apply' ? [] : [{
            title: '变更状态',
            width: 150,
            dataIndex: 'changeApplyStatus',
            render: (_: number) => optionView({ value: _, options: dict.commodity_product_line_value ,filler:'--'})
        }], {
            title: '是否完结',
            dataIndex: 'isFinished',
            width: 150,
            render: (value: number) => {
                return <span>{ isNumber(value) ? value == 1 ? '是' : '否': '--'}</span>
            }
        }] : [{
            title: '版本号',
            width: 150,
            dataIndex: 'version'
        }],
    {
        title: '特批',
        dataIndex: 'isSpecialApproval',
        width: 150,
        render: (value: number) => {
            return <span>{ isNumber(value) ? value == 1 ? '是' : '否': '--'}</span>
        }
    }, {
        title: '场景类型',
        width: 150,
        dataIndex: 'sceneType',
        render: (_) => optionView({ value: _, options: dict.finance_forecast_quotation_scene_type ,filler:'--'})
    }, {
        title: '项目编号',
        dataIndex: 'projectCode',
        width: 150,
        render: (_)=> _||'--',
    }, {
        title: '项目名称',
        dataIndex: 'projectName',
        render: (_)=> _||'--',
        width: 150,
    }, {
        title: '申请方',
        dataIndex: type == 'change-apply' ?'forecastQuotationApplicantName':'applicantName',
        width: 150,
    }, {
        title: '申请时间',
        dataIndex: 'applicationTime',
        render: (value) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    },
    ...type == 'change-apply' ?[{
        title: '申请人',
        dataIndex: 'applicantName',
    }]: [],
    ...['shopping', 'pre-apply'].includes(type) ? [{
        title: '开始时间',
        dataIndex: 'startTime',
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    }, {
        title: '结束时间',
        dataIndex: 'endTime',
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    }, {
        title: '所属人',
        dataIndex: 'ownerName'
    }, {
        title: '所属组织',
        dataIndex: 'ownerOrgName'
    },
    ...type == 'shopping' ? [{
        title: '创建时间',
        dataIndex: 'createdTime',
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    }] : []] : []
]

export const dalayApplyTableColumn: (actionListConf: any, navigateToView:any) => ColumnsType<IDelayTableItem> = (actionListConf, navigateToView) => [{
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
            {record.actionList?.map(o => {
                const item: any = Object.values(actionListConf).find((i: any) => i.title == o)
                return (
                    <AuthWrapper permissionId={`/finance/pre-apply-management/delay-apply/${item?.permission}`}>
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
    width: 180,
    dataIndex: 'status',
    render: (val, record) => {
        const todo = record.processInstanceName
        return (
            <div>
                <span style={{ color: getPriceStatusColor(val), fontWeight: 600 }}>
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
    dataIndex: 'extensionMode',
    render: (_) => { return optionView({ value: _, options: dict?.finance_forecast_quotation_extension_application_extension_mode ,filler:'--'})}
}, {
    title: '延期信息',
    width: 180,
    dataIndex: 'id',
    render: (_, record) => {
        return record.extensionMode == 1 ? `延期${record.extensionDays}天` : `延期至${record.extensionDate ? dayjs(record.extensionDate).format('YYYY-MM-DD') : '--'}`
    }
}, {
    title: '申请原因',
    width: 180,
    dataIndex: 'applicationReason',
    render: (_) => (_ || '--')
}, {
    title: '补充合同',
    width: 180,
    dataIndex: 'id',
    render: (_) => { }
}, {
    title: '申请人',
    width: 180,
    dataIndex: 'applicantName',
    render: (_) => (_ || '--')
}, {
    title: '申请时间',
    width: 180,
    dataIndex: 'applicationTime',
    render: (_) => { return _ ? dayjs(_).format('YYYY-MM-DD hh:mm:ss') : '--' }
}, {
    title: '预报单号',
    width: 180,
    dataIndex: 'forecastQuotationId',
    render: (_) => (_ || '--')
}, {
    title: '价格编号',
    width: 180,
    dataIndex: 'code',
    render: (_,record) => {
        return (<Typography.Link onClick={() => navigateToView('pre-apply', {id: record.forecastQuotationId})}>{_ }</Typography.Link>)
    }
}, {
    title: '批复日期',
    width: 180,
    dataIndex: 'approvedDate',
    render: (_) => { return _ ? dayjs(_).format('YYYY-MM-DD hh:mm:ss') : '--' }
}, {
    title: '延期前有效期',
    width: 180,
    dataIndex: 'endTimeBeforeExtension',
    render: (_) => { return _ ? dayjs(_).format('YYYY-MM-DD hh:mm:ss') : '--' }
}, {
    title: '已延期次数',
    width: 180,
    dataIndex: 'extendTimes',
    render: (_) => (_ || '--')
}, {
    title: '场景类型',
    width: 180,
    dataIndex: 'sceneType',
    render: (_) => (optionView({ value: _, options: dict?.finance_forecast_quotation_scene_type ,filler:'--'}))
}, {
    title: '申请方',
    width: 180,
    dataIndex: 'forecastQuotationApplicantName',
    render: (_) => (_ || '--')
}, {
    title: '项目编号',
    width: 180,
    dataIndex: 'projectCode',
    render: (_) => (_ || '--')
}, {
    title: '项目名称',
    width: 180,
    dataIndex: 'projectName',
    render: (_) => (_ || '--')
}, {
    title: '战略项目编号',
    width: 180,
    dataIndex: 'strategicProjectCode',
    render: (_) => (_ || '--')
}, {
    title: '战略项目名称',
    width: 180,
    dataIndex: 'strategicProjectName',
    render: (_) => (_ || '--')
}]

export const formInputList = (ifChange: boolean) => {
	const preFields = {
		statusList: {
			title: '状态',
			placeholder: '请选择',
			widget: 'select',
			props: {
				mode: 'multiple',
				allowClear: true,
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
				allowClear: true,
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				]
			}
		},
		sceneTypeList: {
			title: '场景类型',
			placeholder: '请选择',
			widget: 'select',
			type: 'number',
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.finance_forecast_quotation_scene_type
			}
		},
		applicantNameAllLike: {
			type: 'string',
			title: '申请方',
			placeholder: '请输入申请方',
			widget: 'input',
			// hidden: ifChange,
			props: {
				maxLength: 100
			}
		},
		applyTime: {
			type: 'array',
			title: '申请时间',
			widget: 'dateRange',
			props: {
				allowClear: true
			}
		},

		startTime: {
			type: 'array',
			title: '开始时间',
			widget: 'dateRange',
			// hidden: ifChange,
			props: {
				allowClear: true
			}
		},
		endTime: {
			type: 'array',
			title: '结束时间',
			widget: 'dateRange',
			// hidden: ifChange,
			props: {
				allowClear: true
			}
		},
		modelAllLike: {
			type: 'string',
			title: '商品型号',
			placeholder: '请输入商品型号',
			// hidden: ifChange,
			widget: 'input',
			props: {
				maxLength: 100
			}
		},
		isFinished: {
			title: '是否完结',
			placeholder: '请选择',
			// hidden: ifChange,
			widget: 'select',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				]
			}
		},
		isExtendable: {
			title: '允许延期',
			placeholder: '请选择',
			// hidden: ifChange,
			widget: 'select',
			props: {
				allowClear: true,
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				]
			}
		},
		extensionApplicationStatusList: {
			title: '延期申请',
			placeholder: '请选择',
			// hidden: ifChange,
			widget: 'select',
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.finance_forecast_quotation_extension_application_status
			}
		},
		changeApplyStatusList: {
			title: '变更状态',
			type: 'array',
			placeholder: '请选择',
			widget: 'select',
			// hidden: ifChange,
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.finance_forecast_quotation_change_apply_status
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
		ownerNameAllLike: {
			type: 'string',
			title: '所属人',
			placeholder: '请输入所属人',
			hidden: ifChange,
			widget: 'input',
			props: {
				maxLength: 100
			}
		}
	}
	const forecastFields = {
		statusList: {
			title: '状态',
			placeholder: '请选择',
			widget: 'select',
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.finance_forecast_quotation_change_apply_status
			}
		},
		forecastQuotationCodeAllLike: {
			type: 'string',
			title: '预报单号',
			placeholder: '请输入预报单号',
			widget: 'input',
			props: {
				maxLength: 100
			}
		},
		forecastQuotationPriceCodeAllLike: {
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
				allowClear: true,
				options: [
					{ label: '是', value: 1 },
					{ label: '否', value: 0 }
				]
			}
		},
		forecastQuotationSceneTypeList: {
			title: '场景类型',
			placeholder: '请选择',
			widget: 'select',
			type: 'number',
			props: {
				mode: 'multiple',
				allowClear: true,
				options: dict.finance_forecast_quotation_scene_type
			}
		},
		forecastQuotationApplicantNameAllLike: {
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
			widget: 'dateRange',
			props: {
				allowClear: true
			}
		},
		applicantNameAllLike: {
			type: 'string',
			title: '申请人',
			placeholder: '请输入申请人',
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
		}
	}

	return {
		...(ifChange ? forecastFields : preFields)
	}
}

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
