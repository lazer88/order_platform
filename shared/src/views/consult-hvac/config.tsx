import { ColumnsType, Popconfirm, Space, Typography, Tag } from "@shared/deps/antd"
import { IHVACTableItem } from "./interface"
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from "@shared/deps/dayjs"
import { DictHandler } from '@/utils/common'
import { PARTICIPATIONMODEMAP, processList } from "../consult/consult-order/futures/config"
export const dict = await DictHandler('consult_hvac_design_status,oppty_project_type,oppty_project_status,consult_hvac_design_type,consult_hvac_design_project_category,consult_action_type,consult_havc_sale_evaluation_status', {valueToNumber: true})

export const hvacTableColumn: (actionListConf: any) => ColumnsType<IHVACTableItem> = (actionListConf) => [{
    title: '序号',
    width: 80,
    dataIndex: 'id',
    fixed: true,
    render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
}, {
    title: '操作',
    width: 160,
    fixed: true,
    render: (_, record) => (
        <Space>
            {record.statusActionList?.map(o => {
                const item: any = Object.values(actionListConf).find((i: any) => i.title == o)
                return (
                    <AuthWrapper permissionId={`/consult/consult-hvac/${item?.permission}`}>
                        {item?.title === '删除' ?
                            <Popconfirm title="确认删除?" onConfirm={() => item?.func(record.id, record)} >
                                <Typography.Link type='danger'>
                                    {item.title}
                                </Typography.Link>
                            </Popconfirm>
                            :
                            <Typography.Link
                                onClick={() => item?.func(record.id, record)}
                            >
                                {item?.title}
                            </Typography.Link>}
                    </AuthWrapper>
                )
            })}
        </Space>
    )
}, {
    title: '咨询单号',
    width: 220,
    dataIndex: 'code'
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
        const todo = record.todoTaskNodeName || record?.todoTasks?.map(v => v.assigneeName).join('，')
        return (
            <div>
                <span style={{ color: obj[val], fontWeight: 600 }}>
                    {dict?.consult_hvac_design_status?.find((o: any) => o.value == val)?.label}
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
    title: '项目编号',
    dataIndex: 'projectCode'
}, {
    title: '项目名称',
    width: 200,
    ellipsis: { showTitle: true },
    dataIndex: 'projectName'
}, {
    title: '工程项目进展',
    dataIndex: 'projectProgress',
    render: (value: number) => {
        return <span>{value ? processList.find(i => i.value == value)?.label : '/'}</span>
    }
}, {
    title: '总部参与方式',
    ellipsis: { showTitle: true },
    dataIndex: 'participationMode',
    render: value => (value ? PARTICIPATIONMODEMAP[value].label : '')
    }, {
    title: '评价状态',
    dataIndex: 'saleEvaluationStatus',
    render: (val, record) => {
        const type = record.itemPageVOList?.[0].saleEvaluationStatus
        return <span>{type ? dict.consult_havc_sale_evaluation_status?.find(i => i.value == type)?.label : '-'}</span>
    }
}, {
    title: '项目类别',
    dataIndex: '',
    ellipsis: {showTitle: true},
    render: (val, record) => {
        const type = record.itemPageVOList?.[0].projectCategory
        return dict.consult_hvac_design_project_category?.find((o: any) => o.value == type)?.label
    }
}, {
    title: '方案类型',
    dataIndex: '',
    ellipsis: {showTitle: true},
    render: (val, record) => {
        const type = record.itemPageVOList?.[0].designType
        return dict.consult_hvac_design_type?.find((o: any) => o.value == type)?.label
    }
}, {
    title: '创建人',
    width: 200,
    ellipsis: {showTitle: true},
    dataIndex: 'createdByName'
}, {
    title: '所属公司',
    width: 250,
    ellipsis: {showTitle: true},
    dataIndex: 'rootOrgName'
}, {
    title: '创建时间',
    dataIndex: 'createdTime',
    width: 200,
    render: (value) => {
        return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
    }
    },
    
]
export const hvacRateSchema = {
    replyTimeliness: {
        title: '答复及时性',
        type: 'number',
        widget: 'rateText',
        readOnlyWidget: 'rateReadOnly',
        rules: [{ required: true, message: '请对答复及时性进行评分' }],
    },
    technicianAttitude: {
        title: '技术员态度',
        type: 'number',
        widget: 'rateText',
        readOnlyWidget: 'rateReadOnly',
        rules: [{ required: true, message: '请对技术员态度进行评分' }],
    },
    meetProjectRequirement: {
        title: '是否满足项目需求',
        type: 'number',
        widget: 'radio',
        rules: [{ required: true, message: '请选择是否满足项目需求' }],
        props: {
            options: [
                { label: '满足', value: 1 },
                { label: '不满足', value: 0 }
            ]
        },
    },
    unsatisfiedReason: {
        title: '请填写不满足原因',
        type: 'string',
        widget: 'textArea',
        hidden: "{{formData?.meetProjectRequirement !== 0}}",
        rules: [
            { required: true, message: '请输入不满足原因' },
            { max: 300, message: '最多 300 字' }
        ],
        props: {
            rows: 4,
            maxLength: 300,
            showCount: true,
            placeholder: '请输入不满足原因'
        },
        span: 24
    }
}
export const hvacAdminTableColumn: (actionListConf: any) => ColumnsType<IHVACTableItem> = (actionListConf) => hvacTableColumn(actionListConf).concat(
    [{
        title: '申请时间',
        dataIndex: 'applicationTime',
        width: 200,
        render: (value) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
        }
    },
    {
        title: '更新时间',
        width: 200,
        dataIndex: 'updatedTime',
        render: (value) => {
            return value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '-'
        }
        }])
    
export const defaultTime = [
	// new Date(dayjs().subtract(30, 'days').format('YYYY-MM-DD') + ' 00:00:00').getTime(),
	// new Date(dayjs().endOf('day').format('YYYY-MM-DD') + ' 23:59:59').getTime()
	`${dayjs().subtract(30, 'days').format('YYYY-MM-DD')} 00:00:00`,
	`${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
]

export const formInputList = (isAdmin = false) => ({
    codeAllLike: {
        type: 'string',
        title: '咨询单号',
        placeholder: '请输入咨询单号',
        widget: 'input',
        props: {
			maxLength: 15
		}
    },
    projectCodeLike: {
        type: 'string',
        title: '项目编号',
        placeholder: '请输入项目编号',
        widget: 'input',
        props: {
			maxLength: 12
		}
    },
    projectCategory: {
        title: '项目类别',
        placeholder: '请选择项目类别',
        widget: 'select',
        props: {
            options: dict.consult_hvac_design_project_category
        }
    },
    projectNameLike: {
        type: 'string',
        title: '项目名称',
        placeholder: '请输入项目名称',
        widget: 'input',
        props: {
			maxLength: 255
		}
    },
    designType: {
        title: '方案类型',
        placeholder: '请选择方案类型',
        widget: 'select',
        props: {
            options: dict.consult_hvac_design_type
        }
    },
    status: {
        title: '单据状态',
        placeholder: '请选择单据状态',
        widget: 'select',
        props: {
            options: dict.consult_hvac_design_status
        }
    },
    createdTime: {
        type: 'array',
        title: '创建时间',
        widget: 'dateRangePlus',
        defaultValue: defaultTime,
        props: {
            allowClear: true,
            cycle: 6,
			cycleUnit: 'month'
        }
    },
    
    ...isAdmin ? {
        applicationTime: {
            type: 'array',
            title: '申请时间',
            widget: 'dateRangePlus',
            props: {
                allowClear: true,
                cycle: 3,
                cycleUnit: 'year'
            }
        },
        saleEvaluationStatus: {
            title: '评价状态',
            placeholder: '请选择评价状态',
            widget: 'select',
            props: {
                allowClear: true,
                options: dict.consult_havc_sale_evaluation_status
            },
        },
        updatedTime: {
            type: 'array',
            title: '更新时间',
            widget: 'dateRangePlus',
            props: {
                allowClear: true,
                cycle: 3,
                cycleUnit: 'year'
            }
        }
    } : {
        saleEvaluationStatus: {
        title: '评价状态',
        placeholder: '请选择评价状态',
        widget: 'select',
        props: {
            allowClear: true,
            options: dict.consult_havc_sale_evaluation_status
        },
    },
    }
})
export const optionView = (props: any) => {
    const { value, options,filler = '-' } = props
    return <div>{value? options?.find((o: any) => o.value == value)?.label: filler}</div>
}

export const schema =({
    type: 'object',
    column: 4,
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
                label: '申请信息'
            }
        },
        code: {
            title: '咨询单号',
            type: 'string',
            widget: 'html',
        },
        applicationPerson: {
            title: '申请人',
            type: 'string',
            widget: 'html',
        },
        applicationPersonPhone: {
            title: '申请人电话',
            type: 'string',
            widget: 'html',
        },
        applicationTime: {
            title: '申请时间',
            type: 'string',
            default: dayjs().format('YYYY-MM-DD HH:mm:ss'),
            widget: 'html',
        },
        titleBar2: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '项目信息'
            }
        },
        projectCode: {
            type: 'string',
            title: '项目编号',
            widget: 'projectChoose',
            required: true,
            span: 12
        },
        name: {
            title: '项目名称',
            type: 'string',
            widget: 'html',
            span: 12
        },
        participationMode: {
            title: '总部参与方式',
            type: 'string',
            widget: 'optionView',
            props: {
                options: Object.values(PARTICIPATIONMODEMAP)
            },
            span: 12
        },
        projectType: {
            title: '项目类型',
            type: 'number',
            widget: 'optionView',
            readOnlyWidget: 'optionView',
            props: {
                options: dict.oppty_project_type
            },
            span: 12
        },
        contractUnit: {
            title: '合同单位',
            type: 'string',
            widget: 'html',
            span: 12
        },
        executiveSubject: {
            title: '执行单位',
            type: 'string',
            widget: 'html',
            span: 12
        },
        executiveSubjectContactName: {
            title: '执行单位联系人',
            type: 'string',
            widget: 'html',
            span: 12
        },
        executiveSubjectContactNo: {
            title: '联系人手机号',
            type: 'string',
            widget: 'html',
            span: 12
        },
        industryCategoryName: {
            title: '行业大类',
            type: 'string',
            widget: 'html',
            span: 12
        },
        industrySegmentationName: {
            title: '行业细分',
            type: 'string',
            widget: 'html',
            span: 12
        },
        projectUseName: {
            title: '项目用途',
            type: 'string',
            widget: 'html',
            span: 12
        },
        projectProgress: {
            title: '工程项目进展',
            type: 'string',
            widget: 'optionView',
            props: {
                options: processList
            },
            span: 12
        },
        engineeringDescription: {
            title: '工程详细说明',
            type: 'string',
            widget: 'textArea',
            required: true,
            span: 12,
            maxLength: 1000,
        },
        correspondingBusinessDept: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '咨询信息'
            }
        },
        cardConsultInfoDTOList: {
            type: 'object',
            properties: {
                designType: {
                    title: '方案类型',
                    placeholder: '请选择方案类型',
                    widget: 'select',
                    readOnlyWidget: 'optionView',
                    required: true,
                    span: 12,
                    props: {
                        options: dict.consult_hvac_design_type
                    }
                },
                projectCategory: {
                    title: '项目类别',
                    placeholder: '请选择项目类别',
                    required: true,
                    readOnlyWidget: 'optionView',
                    span: 12,
                    widget: 'select',
                    props: {
                        options: dict.consult_hvac_design_project_category
                    }

                },
                projectAttachment: {
                    title: '项目资料附件',
                    widget: 'uploadFile',
                    // width: 250,
                    readOnlyWidget: 'fileView',
                    rules: [
                        {
                            required: true,
                            message: '请上传文件'
                        }
                    ],
                    span: 24,
                    props: {
                        accept: '.zip,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg,.dwg,.ahus,.cdr,.rvt,.rfa',
                        singleMaxSize: 50,
                        maxNum: 10,
                        multiple: true,
                        upName: '上传文件'
                    }
                },
                projectOverviewRequirement: {
                    title: '项目概况与设计要求',
                    widget: 'textArea',
                    readOnlyWidget: 'html',
                    span: 12,
                    maxLength: 500,
                },
                title:{
                    type: 'string',
                    widget: 'titleBar',
                    readOnlyWidget: 'titleBar',
                    span: 24,
                    hidden: `{{!formData.cardConsultInfoDTOList.replyContent}}`,
                    props: {
                        label: '答复内容'
                    }
                },
                replyContent: {
                    type: 'string',
                    title: '答复内容',
                    span: 12,
                    widget: 'textArea',
                    hidden: `{{!formData.cardConsultInfoDTOList.replyContent}}`,
                    readOnlyWidget: 'html'
                },
                replyAttachment: {
                    type: 'string',
                    title: '附件内容',
                    span: 12,
                    hidden: `{{!formData.cardConsultInfoDTOList.replyContent}}`,
                    readOnlyWidget: 'fileView',
                    widget: 'uploadFile',
                    // width: 250,
                    rules: [
                        {
                            required: true,
                            message: '请上传文件'
                        }
                    ],
                    props: {
                        accept: '.zip,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg,.dwg,.ahus,.cdr,.rvt,.rfa',
                        singleMaxSize: 50,
                        singleDocumentMaxSize: 50,
                        maxNum: 10,
                        multiple: true,
                        upName: '上传文件'
                    }
                },
                title3: {
                    type: 'string',
                    widget: 'titleBar',
                    readOnlyWidget: 'titleBar',
                    span: 24,
                    hidden: `{{!formData.cardConsultInfoDTOList.replyContent || formData.cardConsultInfoDTOList.saleEvaluationStatus === 1}}`,
                    props: {
                        label: '服务评价'
                    }
                },
                replyTimeliness: {
                    title: '答复及时性',
                    type: 'number',
                    readOnlyWidget: 'rateReadOnly',
                    disabled: true,
                    hidden: `{{!formData.cardConsultInfoDTOList?.replyTimeliness}}`,
                    span: 12
                },
                technicianAttitude: {
                    title: '技术员态度',
                    type: 'number',
                    readOnlyWidget: 'rateReadOnly',
                    disabled: true,
                    hidden: `{{!formData.cardConsultInfoDTOList?.technicianAttitude}}`,
                    span: 12
                },
                meetProjectRequirement: {
                    title: '是否满足项目需求',
                    type: 'number',
                    readOnlyWidget: 'radio',
                    hidden: `{{!formData.cardConsultInfoDTOList?.technicianAttitude}}`,
                    props: {
                        options: [
                            { label: '满足', value: 1 },
                            { label: '不满足', value: 0 }
                        ]
                    },
                    span: 12
                },
                unsatisfiedReason: {
                    title: '不满足原因',
                    type: 'string',
                    widget: 'textArea',
                    hidden: "{{formData?.cardConsultInfoDTOList?.meetProjectRequirement !== 0}}",
                    span: 24
                },
                /** 读opic 待评价时展示可提交的评价表单 */
                saleEvaluationStatus: {
                    span: 24,
                    type: 'string',
                    widget: 'evaluationForm',
                    readOnlyWidget: 'evaluationForm',
                    hidden: `{{formData.cardConsultInfoDTOList?.saleEvaluationStatus !== 1}}`,
                },
                replyRecord: {
                    span: 24,
                    type: 'array',
                    hidden: `{{!formData.cardConsultInfoDTOList?.replyRecord?.length}}`,
                    widget: 'replyRecord',
                    readOnlyWidget: 'replyRecord',
                },

            }
        }
    }
})

export const approvalSchema = (todoTask: any)=> ({
    type: 'object',
    column: 4,
    colon: true,
    labelWidth: 140,
    displayType: 'row',
    properties: {
        opptyProjectId: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '申请信息'
            }
        },
        code: {
            title: '咨询单号',
            
            type: 'string',
            widget: 'html',
        },
        applicationPerson: {
            title: '申请人',
            type: 'string',
            widget: 'html',
        },
        applicationPersonPhone: {
            title: '申请人电话',
            type: 'string',
            widget: 'html',
        },
        applicationTime: {
            title: '申请时间',
            type: 'string',
            default: dayjs().format('YYYY-MM-DD hh:mm:ss'),
            widget: 'html',
        },
        titleBar2: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '项目信息'
            }
        },
        projectCode: {
            type: 'string',
            title: '项目编号',
            widget: 'projectChoose',
            readonly: true,
            span: 12
        },
        name: {
            title: '项目名称',
            type: 'string',
            widget: 'html',
            span: 12
        },
        participationMode: {
            title: '总部参与方式',
            type: 'string',
            widget: 'optionView',
            props: {
                options: Object.values(PARTICIPATIONMODEMAP)
            },
            span: 12
        },
        projectType: {
            title: '项目类型',
            type: 'number',
            widget: 'optionView',
            readonly: true,
            readOnlyWidget: 'optionView',
            props: {
                options: dict.oppty_project_type
            },
            span: 12
        },
        contractUnit: {
            title: '合同单位',
            type: 'string',
            widget: 'html',
            span: 12
        },
        executiveSubject: {
            title: '执行单位',
            type: 'string',
            widget: 'html',
            span: 12
        },
        executiveSubjectContactName: {
            title: '执行单位联系人',
            type: 'string',
            widget: 'html',
            span: 12
        },
        executiveSubjectContactNo: {
            title: '联系人手机号',
            type: 'string',
            widget: 'html',
            span: 12
        },
        industryCategoryName: {
            title: '行业大类',
            type: 'string',
            widget: 'html',
            span: 12
        },
        industrySegmentationName: {
            title: '行业细分',
            type: 'string',
            widget: 'html',
            span: 12
        },
        projectUseName: {
            title: '项目用途',
            type: 'string',
            widget: 'html',
            span: 12
        },
        projectProgress: {
            title: '工程项目进展',
            type: 'string',
            widget: 'optionView',
            props: {
                options: processList
            },
            span: 12
        },
        engineeringDescription: {
            title: '工程详细说明',
            type: 'string',
            widget: 'html',
            span: 12
        },
        correspondingBusinessDept: {
            type: 'string',
            widget: 'titleBar',
            readOnlyWidget: 'titleBar',
            span: 24,
            props: {
                label: '咨询信息'
            }
        },
        cardConsultInfoDTOList: {
            type: 'object',
            properties: {
                designType: {
                    title: '方案类型',
                    placeholder: '请选择方案类型',
                    widget: 'optionView',
                    span: 12,
                    props: {
                        options: dict.consult_hvac_design_type
                    }
                },
                projectCategory: {
                    title: '项目类别',
                    placeholder: '请选择项目类别',
                    span: 12,
                    widget: 'optionView',
                    props: {
                        options: dict.consult_hvac_design_project_category
                    }

                },
                projectAttachment: {
                    title: '项目资料附件',
                    widget: 'fileView',
                    // width: 250,
                    span: 12,
                },
                projectOverviewRequirement: {
                    title: '项目概况与设计要求',
                    widget: 'html',
                    span: 24,
                },
                title:{
                    type: 'string',
                    widget: 'titleBar',
                    readOnlyWidget: 'titleBar',
                    span: 24,
                    hidden: !todoTask.visibleFieldTags?.includes('replyContent'),
                    props: {
                        label: '答复内容'
                    }
                },
                replyContent: {
                    type: 'string',
                    title: '答复内容',
                    span: 24,
                    widget: 'textArea',
                    required: true,
                    readOnly: todoTask.uneditableFieldTags?.includes('replyContent'),
                    hidden: !todoTask.visibleFieldTags?.includes('replyContent'),
                    readOnlyWidget: 'html'
                },
                replyAttachment: {
                    type: 'string',
                    title: '附件内容',
                    span: 12,
                    hidden: !todoTask.visibleFieldTags?.includes('replyAttachment'),
                    readOnlyWidget: 'fileView',
                    readOnly: todoTask.uneditableFieldTags?.includes('replyAttachment'),
                    widget: 'uploadFile',
                    // width: 250,
                    rules: [
                        {
                            required: true,
                            message: '请上传文件'
                        }
                    ],
                    props: {
                        accept: '.zip,.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.png,.jpg,.dwg,.ahus,.cdr,.rvt,.rfa',
                        singleMaxSize: 50,
                        singleDocumentMaxSize: 50,
                        maxNum: 10,
                        multiple: true,
                        upName: '上传文件'
                    }
                },
            }
        }
    }
})