import { Button, Flex, Popconfirm, Radio, Space, Tooltip, Typography } from "antd"
import { IDelayTableItem, ITableItem } from "./interface"
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from "dayjs"
import { DictHandler } from '@/utils/common'
import { optionView } from "../consult-hvac/config"
import { isNumber, round } from "lodash"
import { lodashToFixed, textAlignEnd } from "./apply-change-approve/components/form-apply-list/utils"
import { PriceListProps, PriceListType } from "./apply-change-approve/interface"
import { ColumnsType } from "antd/es/table"
import { showStringByLength } from "@shared/src/utils/common"
import ContractFileRender from "./components/contract-file-render"
export const dict = await DictHandler('finance_file_classification,finance_forecast_quotation_extension_application_status,finance_forecast_quotation_status,finance_forecast_quotation_change_apply_status,commodity_product_line_value,finance_forecast_quotation_contract_option,finance_forecast_quotation_region_scope_config,finance_forecast_quotation_extension_application_status,finance_forecast_quotation_scene_type,contract_terms_type,contract_performance_clause_settlement_method,finance_forecast_quotation_extension_application_extension_mode,finance_forecast_quotation_extension_application_extension_mode', { valueToNumber: true })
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
        width: 280,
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
            render: (value: number, record: any) => {
                return <div>{isNumber(value) ? value == 1 ? '是' : '否' : '--'} <div>
                {record.extensionDescription ? showStringByLength(`(${record.extensionDescription})`, 10): ''}
                </div></div>
            }
        }, {
            title: '延期申请',
            dataIndex: 'extensionApplicationStatus',
            width: 150,
            render: (_: number, record: any) => {
                return <div>
                    <span style={{ color: getPriceStatusColor(_), fontWeight: 600 }}>{optionView({ value: _, options: dict.finance_forecast_quotation_extension_application_status, filler: '--' })}</span>
                    {record.extendTimes > 0 && <div style={{
                        fontSize: 12,
                        color: 'rgb(102, 102, 102)'
                    }}>(已申请：{record.extendTimes}次)</div>}
                </div>
            }
        },
        ...type == 'change-apply' ? [] : [{
            title: '变更状态',
            width: 150,
            dataIndex: 'changeApplyStatus',
            render: (_: number, record: any) => <div>
                <span style={{ color: getPriceStatusColor(_), fontWeight: 600 }}>
                    {optionView({ value: _, options: dict.finance_forecast_quotation_change_apply_status, filler: '--' })}
                </span>
                {_ == 22 && <div style={{
                    fontSize: 12,
                    color: 'rgb(102, 102, 102)'
                }}>({record.changeApplyProcessInstanceName})</div>}
                </div>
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
        render: (_)=> showStringByLength(_, 12, '--'),
    }, {
        title: '项目名称',
        dataIndex: 'projectName',
        render: (_)=> showStringByLength(_, 12, '--'),
        width: 200,
    }, {
        title: '申请方',
        ellipsis: {showTitle: true},
        dataIndex: type == 'change-apply' ?'forecastQuotationApplicantName':'applicantName',
        width: 300,
        render: (_)=> showStringByLength(_, 12, '--'),
    }, {
        title: '申请时间',
        dataIndex: 'applicationTime',
        ellipsis: {showTitle: true},
        width: 250,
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
        width: 250,
        dataIndex: 'startTime',
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    }, {
        title: '结束时间',
        dataIndex: 'endTime',
        width: 250,
        render: (value: number) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    }, {
        title: '所属人',
        dataIndex: 'ownerName',
        width: 250,
        render: (_: string)=> showStringByLength(_, 5, '--'),
    }, {
        title: '所属组织',
        dataIndex: 'ownerOrgName',
        width: 300,
        ellipsis: {showTitle: true},
        render: (_: string)=> showStringByLength(_, 12, '--'),
    },
    ...type == 'shopping' ? [{
        title: '创建时间',
        width: 250,
        dataIndex: 'createdTime',
        ellipsis: {showTitle: true},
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
                    {dict?.finance_forecast_quotation_extension_application_status?.find((o: any) => o.value == val)?.label}
                </span>
                {todo && (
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
    dataIndex: 'extensionDays',
    render: (_, record) => {
        return record.extensionMode == 1 ? `延期${record.extensionDays}天` : `延期至${record.extensionDate ? dayjs(record.extensionDate).format('YYYY-MM-DD') : '--'}`
    }
}, {
    title: '申请原因',
    width: 180,
    dataIndex: 'applicationReason',
    render: (_) => showStringByLength(_, 12)
}, {
    title: '补充合同',
    width: 180,
    dataIndex: 'contractFileVO',
    render: (_,record) => {
        return <ContractFileRender contractOption={record.contractOption} value={_} supplementaryContractOption={record.supplementaryContractOption} contractName={record.contractName} contractId={record.contractId}/>
    }
}, {
    title: '申请人',
    width: 180,
    dataIndex: 'applicantName',
    render: (_) => (_ || '--')
}, {
    title: '申请时间',
    width: 180,
    dataIndex: 'applicationTime',
    render: (_) => { return _ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--' }
}, {
    title: '预报单号',
    width: 180,
    dataIndex: 'code',
    render: (_) => (_ || '--')
}, {
    title: '价格编号',
    width: 180,
    dataIndex: 'priceCode',
    render: (_,record) => {
        return (<Typography.Link onClick={() => navigateToView('pre-apply', {id: record.forecastQuotationId})}>{_ }</Typography.Link>)
    }
}, {
    title: '批复日期',
    width: 180,
    dataIndex: 'approvedDate',
    render: (_) => { return _ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--' }
}, {
    title: '延期前有效期',
    width: 180,
    dataIndex: 'endTimeBeforeExtension',
    render: (_) => { return _ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss') : '--' }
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
    render: (_) => showStringByLength(_, 12,'--')
}, {
    title: '项目编号',
    width: 180,
    dataIndex: 'projectCode',
    render: (_) => (_ || '--')
}, {
    title: '项目名称',
    width: 180,
    dataIndex: 'projectName',
    render: (_) => showStringByLength(_, 12,'--')
}, {
    title: '战略项目编号',
    width: 180,
    dataIndex: 'strategicProjectCode',
    render: (_) => (_ || '--')
}, {
    title: '战略项目名称',
    width: 180,
    dataIndex: 'strategicProjectName',
    render: (_) => showStringByLength(_, 12,'--')
}]

export const formInputList = (ifChange: boolean) => {
	const preFields = {
		statusList: {
			title: '状态',
			placeholder: '请选择状态',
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
			placeholder: '请选择是否特批',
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
			placeholder: '请选择场景类型',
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
			placeholder: '请选择是否完结',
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
			placeholder: '请选择允许延期',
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
			placeholder: '请选择延期申请',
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
			placeholder: '请选择变更状态',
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
			placeholder: '请选择状态',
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
			placeholder: '请选择是否特批',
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
			placeholder: '请选择场景类型',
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

const getNumtoString = (num: any, type: 'number' | 'price') => {
    if (Number(num) > 0) return type === 'number' ? num : round(num, 2).toFixed(2)
    if (isNumber(num)) return '--'
    return num ?? '--'
}
const titleSpan = (title: string, show: boolean) => {
    if (show) {
        return <span>
            <span style={{
                color:'#ff4d4f' ,
                fontSize: 14,
                display: 'inline-block',
                marginRight: 4
            }}>*</span>
            {title}
        </span>
    }
    return title
}
export const getCol = ({
    dict,
    todoTask,
    setCheckState,
    toNavigate,
}: PriceListProps) => {
    const col = {
        col_1: {
            title: '序号',
            width: 70,
            render: (text: string, record: PriceListType, index: number) => { index + 1 }
        }
        ,
        col_2: {
            title: '状态',
            width: 100,
            dataIndex: 'status',
            render: (text: number, record: PriceListType) => {
                return text ? <span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>
                    {dict?.finance_forecast_quotation_price_list_status?.[text]}
                </span> : ''
            }
        },
        col_3: {
            title: '关联咨询单',
            width: 170,
            dataIndex: 'consultItemCode',
            render: (text: string, record: PriceListType) => text ?? '--'
        },
        col_4: {
            title: '关联报价单',
            width: 170,
            dataIndex: 'quotationCode',
            render: (text: string, record: PriceListType) => text ?? ''
        },
        col_5: {
            title: '商品型号',
            width: 160,
            dataIndex: 'commodityModel',
            render: (text: string, record: PriceListType) => text ? text : ''
        },
        col_6: {
            title: '商品编码',
            width: 170,
            dataIndex: 'commodityCode',
            render: (text: string, record: PriceListType) => text ? text : '--'
        },
        col_7: {
            title: '规格',
            dataIndex: 'propertyPairVOList',
            width: 170,
            render: (text: string, record: PriceListType) => {
                let tit = ''
                if (record.propertyPairVOList) {
                    record.propertyPairVOList?.map((i: { propertyName: string; value: string }, index: number) => {
                        tit += record.propertyPairVOList?.[index + 1]
                            ? `${i.propertyName} : ${i.value},`
                            : `${i.propertyName} : ${i.value}`
                    })
                }
                return record.propertyPairVOList?.length > 0 ? (
                    <Tooltip
                        styles={{
                            root: {
                                minWidth: '300px',
                                maxWidth: '450px'
                            },
                            body: {
                                color: '#333'
                            }
                        }}
                        placement="topLeft"
                        title={
                            <div style={{ padding: '12px' }}>
                                <div>{record.displayName}</div>
                                <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                                <div>{tit}</div>
                            </div>
                        }
                        color="#fff"
                    >
                        {record.displayName?.length > 12
                            ? `${record.displayName.slice(0, 12)}...`
                            : record.displayName}
                    </Tooltip>
                ) : (
                    record.displayName || '--'
                )
            }
        },
        col_8: {
            title: '生产用编码',
            width: 170,
            dataIndex: 'productionCode',
            render: (text: string, record: PriceListType) => (text ? text : '--')
        },
        col_9: {
            title: '单位',
            width: 70,
            dataIndex: 'unit'
        },
        col_10: {
            title: '是否标品',
            width: 100,
            dataIndex: 'attribute',
            render: (text: number) => (
                <span style={{ color: text == 1 ? '#503FA6' : '#F1761C', fontWeight: 'bold' }}>
                    {dict?.commodity_attribute?.[text] ?? ''}
                </span>
            )
        },
        col_11: {
            title: '是否定制',
            width: 100,
            dataIndex: 'isCustomization',
            render: (text: boolean, record: PriceListType) => {
                return isNumber(text) ? text ? '定制' : '非定制' : '--'
            }
        },
        col_12: {
            title: '询价单号',
            width: 200,
            dataIndex: 'inquiryItemCode',
            render: (text: string, record: PriceListType) => {
                // return <Typography.Link
                //         onClick={async () => {

                //             toNavigate?.({ id: 714, type: 6 })
                //             // toNavigate?.({ id: 2268, type: 5 })
                //         }}
                //     >
                //         {'test2268'}
                //     </Typography.Link>
                return record.inquiryItemCode ? (
                    <Typography.Link
                        onClick={async () => {
                            toNavigate?.({ id: record.inquiryId, type: record.inquiryType ?? 0 })
                        }}
                    >
                        {record.inquiryItemCode}
                    </Typography.Link>
                ) : (
                    '--'
                )
            }
        },
        col_13: {
            title: '批复数量',
            width: 120,
            total: true,
            align: 'right',
            dataIndex: 'approvedQuantity',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'number')
        },
        col_14: {
            title: '批复单价(元)',
            width: 120,
            align: 'right',
            dataIndex: 'approvedUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_15: {
            title: '批复总额(元)',
            width: 120,
            total: true,
            align: 'right',
            dataIndex: 'totalApproved',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.approvedUnitPrice) * Number(record.approvedQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_16: {
            title: '批复提货方单价(元)',
            width: 160,
            align: 'right',
            dataIndex: 'approvedConsignorUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_17: {
            title: '批复提货方总额(元)',
            width: 160,
            total: true,
            align: 'right',
            dataIndex: 'totalApprovedConsignorUnitPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.approvedConsignorUnitPrice) * Number(record.approvedQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_18: {
            title: '已用数量',
            width: 100,
            align: 'right',
            dataIndex: 'usedQuantity',
            total: true,
            render: (text: number, record: PriceListType) => isNumber(text) ? text : '--'
        },
        col_19: {
            title: '可用数量',
            width: 100,
            align: 'right',
            dataIndex: 'usedQtys',
            total: true,
            render: (text: number, record: PriceListType) => {
                const num = Number(record.approvedQuantity || 0) - Number(record.usedQuantity || 0)
                return num > 0 ? num : 0
            }
        },
        col_20: {
            title: '申请数量',
            width: 145,
            total: true,
            align: 'right',
            dataIndex: 'applicationQuantity',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'number')
        },
        col_21: {
            title: '申请单价(元)',
            width: 130,
            align: 'right',
            dataIndex: 'applicationUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_22: {
            title: '申请总额(元)',
            width: 120,
            total: true,
            align: 'right',
            dataIndex: 'totalPrice',
            render: (text: number, record: PriceListType) => {
                const val = record.applicationUnitPrice && record.applicationQuantity
                    ? Number(record.applicationUnitPrice) * Number(record.applicationQuantity)
                    : 0
                return getNumtoString(val, 'price')
            }
        },
        col_23: {
            title: '浮动点位(基于基准价)',
            width: 185,
            dataIndex: 'price',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const num = record.applicationUnitPrice && record.standardPrice
                    ? ((Number(record.applicationUnitPrice) - Number(record.standardPrice)) / Number(record.standardPrice)) * 100
                    : '--'
                // 非定制有基准价
                return record.standardPrice
                    ? isNumber(num)
                        ? `${lodashToFixed(num)}%(${record.standardPrice})`
                        : `--(${record.standardPrice})`
                    : '--'
            }
        },
        col_24: {
            title: '提货方单价(元)',
            width: 140,
            align: 'right',
            dataIndex: 'consignorUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_25: {
            title: '提货方总额(元)',
            width: 140,
            total: true,
            align: 'right',
            dataIndex: 'totalConsignorUnitPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.consignorUnitPrice) * Number(record.applicationQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_26: {
            title: '执行方单价(元)',
            width: 140,
            align: 'right',
            dataIndex: 'executorUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_27: {
            title: '执行方总额(元)',
            width: 140,
            align: 'right',
            total: true,
            dataIndex: 'totalExecutorUnitPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.executorUnitPrice) * Number(record.applicationQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_28: {
            title: '合同单价(元)',
            width: 160,
            align: 'right',
            dataIndex: 'contractUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_29: {
            title: '合同总额(元)',
            width: 160,
            total: true,
            align: 'right',
            dataIndex: 'totalContractPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.contractUnitPrice) * Number(record.applicationQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_30: {
            title: '相近机型型号',
            width: 160,
            dataIndex: 'similarModel',
            editTable: todoTask?.editableFieldTags?.includes('similarModel') && todoTask?.taskId,
            render: (text: string, record: PriceListType) => text ?? '--'
        },
        col_31: {
            title: '相近机型编码',
            width: 160,
            dataIndex: 'similarCode',
            editTable: todoTask?.editableFieldTags?.includes('similarCode') && todoTask?.taskId,
            render: (text: string, record: PriceListType) => text ?? '--'
        },
        col_32: {
            title: titleSpan('申报类型', !!(todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId)),
            width: 152,
            dataIndex: 'declarationType',
            align: `${todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId ? 'center' : 'left'}`,
            editTable: todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId,
            render: (text: string, record: PriceListType) => text ? `${dict?.finance_forecast_quotation_declaration_type?.[text.toString()]}` : '--'
        },
        col_33: {
            title: <span>资源品类</span>,
            width: 152,
            dataIndex: 'resourceCategory',
            editTable: todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId,
            align: `${todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId ? 'center' : 'left'}`,
            render: (text: string, record: PriceListType) => text ? `${dict?.finance_forecast_quotation_resource_category?.[text.toString()]}` : '--'
        },
        col_34: {
            title: titleSpan('调整单价(元)', !!(todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId)),
            width: 145,
            dataIndex: 'adjustPrice',
            editTable: todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId,
            align: 'right',
            render: (text: string, record: PriceListType) => text ? `${lodashToFixed(text)}` : '--'
        },
        col_35: {
            title: textAlignEnd('调整差价(元)(相比申请单价)'),
            width: 215,
            dataIndex: 'adjustDifferenceApplicationUnitPrice',
            align: 'right',
            render: (text: string, record: any) => {
                const price =
                    Number(record.adjustPrice) > 0
                        ? Number(record.adjustPrice) - Number(record.applicationUnitPrice)
                        : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return (
                    <span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>{val}</span>
                )
            }
        },
        col_36: {
            title: '调整总额(元)',
            width: 135,
            dataIndex: 'totalAdjustPrice',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.adjustPrice) * Number(record.applicationQuantity)
                return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
            }
        },
        col_37: {
            title: textAlignEnd('调整差额(元)(相比申请总额)'),
            width: 215,
            dataIndex: 'totalAdjustPriceAndPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const price =
                    record.adjustPrice && record.applicationUnitPrice
                        ? (Number(record.adjustPrice) - Number(record.applicationUnitPrice)) *
                        Number(record.applicationQuantity)
                        : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return <span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>{val}</span>
            }
        },
        col_38: {
            title: textAlignEnd('调整点位(基于申请单价)'),
            width: 195,
            dataIndex: 'adjustApplicationUnitPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const num = Number(record.adjustPrice)
                    ? ((Number(record.adjustPrice) - Number(record.applicationUnitPrice)) /
                        Number(record.applicationUnitPrice)) *
                    100
                    : NaN
                const val = !isNaN(num)
                    ? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})`
                    : `--(${lodashToFixed(record.applicationUnitPrice)})`
                return val
            }
        },
        col_39: {
            title: textAlignEnd('调整点位(基于基准价)'),
            width: 185,
            dataIndex: 'adjustPoint',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const num =
                    Number(record.adjustPrice) && Number(record.standardPrice)
                        ? ((Number(record.adjustPrice) - Number(record.standardPrice)) /
                            Number(record.standardPrice)) *
                        100
                        : NaN
                return record.standardPrice
                    ? !isNaN(num)
                        ? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
                        : `--(${lodashToFixed(record.standardPrice)})`
                    : '--'
            }
        },
        col_40: {
            title: titleSpan('定价单价(元)', !!todoTask?.editableFieldTags?.includes('fixedUnitPrice')),
            width: 160,
            dataIndex: 'fixedUnitPrice',
            editTable: todoTask?.editableFieldTags?.includes('fixedUnitPrice'),
            align: `${todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? 'center' : 'right'}`,
            render: (text: string, record: PriceListType) => text ? lodashToFixed(text) : '--'
        },
        col_41: {
            title: textAlignEnd('定价差价(元)(相比申请单价)'),
            width: 215,
            dataIndex: 'adjustDifferenceApplicationUnitPrice',
            align: 'right',
            render: (text: string, record: any) => {
                const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const price = num > 0 ? num - Number(record.applicationUnitPrice) : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return (
                    <span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
                        {val}
                    </span>
                )
            }
        },
        col_42: {
            title: '定价总额(元)',
            width: 135,
            dataIndex: 'totalFixedUnitPrice',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const num = price * Number(record.applicationQuantity)
                return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
            }
        },
        col_43: {
            title: textAlignEnd('定价差额(元)(相比申请总额)'),
            width: 215,
            dataIndex: 'totalFixedUnitPriceAndPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? record.adjustPrice
                    : record.fixedUnitPrice
                const price = num
                    ? (Number(num) - Number(record.applicationUnitPrice)) * Number(record.applicationQuantity)
                    : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return (
                    <span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
                        {val}
                    </span>
                )
            }
        },
        col_44: {
            title: textAlignEnd('定价点位(基于申请单价)'),
            width: 195,
            dataIndex: 'fixedApplicationUnitPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const num = price
                    ? ((price - Number(record.applicationUnitPrice)) / Number(record.applicationUnitPrice)) * 100
                    : NaN
                const val = !isNaN(num)
                    ? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})`
                    : `--(${lodashToFixed(record.applicationUnitPrice)})`
                return val
            }
        },
        col_45: {
            title: textAlignEnd('定价点位(基于基准价)'),
            width: 185,
            dataIndex: 'fixedPoint',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const num =
                    price && Number(record.standardPrice)
                        ? ((price - Number(record.standardPrice)) / Number(record.standardPrice)) * 100
                        : NaN
                return record.standardPrice
                    ? !isNaN(num)
                        ? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
                        : `--(${lodashToFixed(record.standardPrice)})`
                    : '--'
            }
        },
    }
    return col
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

