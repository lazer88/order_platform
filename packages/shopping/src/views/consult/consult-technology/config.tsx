import { Schema } from "@/components/form-render";
import { BASE_PATH, toPath, stripPath } from '@/const'
import { DictHandler, getBtnJurisdiction, showStringByLength, toPrice } from "@/utils/common";
import { ObjectMapStructure } from "@/utils/dict.handler";
import { Popconfirm, Popover, Typography, message } from '@shared/deps/antd';
import { ColumnsType } from '@shared/deps/antd';
import dayjs from '@shared/deps/dayjs';
import { Link, useNavigate } from "react-router-dom";
import { CONSULT_ORDER_PERMISSION, CONSULT_PERMISSION_PREFIX, CONSULT_PROJECT_STATUS_COLOR, CONSULT_STATUS_COLOR } from "@/views/consult/consult-order/delivery/order-delivery/config";
import { deleteById, getConvertOrderPriceData, getDetailConsult, getReplyList } from "@/api/consult/technical";
import OverLine from "@/components/overLine";
import { IOtherDrawer, IProjectOpen } from "./product-selection/interface";
import { SetState } from '@shared/deps/ahooks';
import { IApprovalView } from "./interface";
import AuthWrapper from "@/components/auth-wrapper";
import { showEvaluationDom } from "@shared/src/views/consult-technology/config";

type LocationState = {
    search: any
    pagination: object
}

type Columns = {
    categoryName?: string
    model?: string
    id: number
    todoTasks?: {
		id: number
		taskId: string
		taskKey: string
		taskName: string
		processInstanceId: string
		assignee: number
		assigneeName: string
		formKey: string
	}[]
    processInstanceId: string
    consultType: number
    statusActionList?: string[]
    status?: number
    itemCode?: string
}

interface OperationsProps {
    record: any
    setProjectOpen: SetState<IProjectOpen>
    setOtherDrawer: SetState<IOtherDrawer>
    onReset: () => void
    setApprovalView: SetState<IApprovalView>
    openSingleEvaluation: (consultTechnologyId?: number | undefined) => void
}
const keys = `consult_technology_type,consult_technology_status,oppty_project_status,oppty_project_type,consult_action_type,oppty_participation_mode,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type,consult_technology_root_org_whitelist_config,consult_adjustment_type,consult_technology_evaluation_status`
const dict = await DictHandler(keys, {
    structure: ObjectMapStructure
})

const fileAcceptList = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.xls', '.xlsx', '.zip', '.ahus', '.cdr', '.rvt', '.rfa', '.dwg']

export const fileAccept = fileAcceptList.join(',')
export const fileAcceptWord = fileAcceptList.join(' ')

export const defaultTime = [
    `${dayjs().subtract(1, 'year').format('YYYY-MM-DD')} 00:00:00`,
    `${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
]

// 工程项目进展
const projectProgessDict: Record<number | string, string> = {
    1: '土建中',
    2: '土建完成',
    3: '初步沟通',
    4: '工程方案设计',
    5: '投标文件制作',
    6: '合同签订',
    7: '订单供货',
    8: '安装调试',
    9: '财务决算',
    10: '丢单',
    11: '项目完结',
    12: '投标结果跟进',
    13: '战略项目执行中',
    14: '项目质保',
    15: '项目收尾',
    16: '暂停',
    17: '关闭',
    18: '取消'
}

// 总部参与方式
const participationModeOption = [
    { value: '1', label: '总部直签' },
    { value: '2', label: '总部代签' },
    { value: '3', label: '总部直签工程商' },
    { value: '4', label: '销售公司直接操作' }
]

export const properties: Record<string, Schema> = {
    codeAllLike: {
        title: '咨询单号',
        placeholder: '请输入单号',
        type: 'string',
        max: 255
    },
    itemCodeAllLike: {
        title: '咨询子单号',
        placeholder: '请输入单号',
        type: 'string',
        max: 255
    },
    projectCodeLike: {
        title: '项目编号',
        placeholder: '请输入项目编号',
        type: 'string',
        max: 32
    },
    consultType: {
        title: '咨询类型',
        type: 'number',
        placeholder: '请选择咨询类型',
        widget: 'select',
        props: {
            allowClear: true,
            options: dict?.map?.consult_technology_type ?? [],
            // options: []
        }
    },
    creeateTime: {
        type: 'array',
        title: '创建时间',
        widget: 'dateRangePlus',
        defaultValue: defaultTime,
        props: {
            cycle: 3,
            cycleUnit: 'year'
        }
    },
    categoryIdList: {
        title: '产品系列',
        // widget: 'cascader',
        type: 'array',
        placeholder: '请选择产品系列',
        widget: 'productRange',
        props: {
            allowClear: true,
            // options: []
        }
        // props: {
        // 	multiple: true,
        // 	options: categoryData,
        // 	fieldNames: {
        // 		label: 'name',
        // 		value: 'id',
        // 		children: 'children'
        // 	},
        // 	style: { width: '100%' },
        // 	showCheckedStrategy: 'SHOW_CHILD',
        // 	maxTagCount: 'responsive',
        // 	displayRender: (label: string[]) => label.join('/')
        // }
    },
    modelAllLike: {
        title: '产品型号',
        placeholder: '请输入产品型号',
        type: 'string',
        max: 32
    },
    status: {
        type: 'number',
        title: '单据状态',
        placeholder: '请选择单据状态',
        widget: 'select',
        props: {
            allowClear: true,
            options: dict?.map?.consult_technology_status ?? []
        }
    },
    projectNameLike: {
        title: '项目名称',
        placeholder: '请输入项目名称',
        type: 'string',
        max: 255
    },
    evaluationStatus: {
        type: 'number',
        title: '评价状态',
        placeholder: '请选择评价状态',
        hidden: !showEvaluationDom,
        widget: 'select',
        props: {
            allowClear: true,
            options: dict?.map?.consult_technology_evaluation_status ?? []
        }
    }
}

// 搜索表单
const searchSchema = (categoryData: any): Schema => {
    return {
        type: 'object',
        column: 4,
        labelWidth: 100,
        displayType: 'row',
        properties: {
            codeAllLike: {
                title: '咨询单号',
                placeholder: '请输入单号',
                type: 'string',
                max: 15
            },
            projectCodeLike: {
                title: '项目编号',
                placeholder: '请输入项目编号',
                type: 'string',
                max: 32
            },
            consultType: {
                title: '咨询类型',
                type: 'number',
                placeholder: '请选择咨询类型',
                widget: 'select',
                props: {
                    allowClear: true,
                    options: dict?.map?.consult_technology_type ?? [],
                    // options: []
                }
            },
            creeateTime: {
                type: 'array',
                title: '创建时间',
                widget: 'dateRangePlus',
                props: {
                    cycle: 6,
                    cycleUnit: 'month'
                }
            },
            categoryIdList: {
                title: '产品系列',
                // widget: 'cascader',
                type: 'array',
                placeholder: '请选择产品系列',
                widget: 'productRange',
                props: {
                    allowClear: true,
                    // options: []
                }
                // props: {
                // 	multiple: true,
                // 	options: categoryData,
                // 	fieldNames: {
                // 		label: 'name',
                // 		value: 'id',
                // 		children: 'children'
                // 	},
                // 	style: { width: '100%' },
                // 	showCheckedStrategy: 'SHOW_CHILD',
                // 	maxTagCount: 'responsive',
                // 	displayRender: (label: string[]) => label.join('/')
                // }
            },
            modelAllLike: {
                title: '产品型号',
                placeholder: '请输入产品型号',
                type: 'string',
                max: 32
            },
            status: {
                type: 'number',
                title: '单据状态',
                placeholder: '请选择单据状态',
                widget: 'select',
                props: {
                    allowClear: true,
                    options: dict?.map?.consult_technology_status ?? []
                }
            },
            searchBtn: {
                cellSpan: '1',
                // width: '80%',
                // width: user.customerType !== 1 ? undefined : '100%',
                type: 'html',
                widget: 'searchBtnPage'
            }
        }
    }
}

const linkCheck = (props: OperationsProps) => {
    const { record, setProjectOpen, setOtherDrawer, onReset, setApprovalView } = props
    if (record?.consultType == 1) {
        getDetailConsult(record?.id).then(({ data }) => {
            let detailValue = data
            // 产品类型
            if (detailValue?.technologyReply) {
                detailValue.technologyReply.productType = dict?.consult_product_type?.[detailValue?.technologyReply?.productType]
            }
            // 流程实例id
            detailValue.processInstanceId = record?.processInstanceId
            detailValue.processInstanceIdList = record?.processInstanceIdList
            // detailValue.processInstanceId = "6b42b81c-76fe-11ef-bb59-3e0e681124e0"
            detailValue.status = +record?.status
            detailValue.innerProcessInstanceId = record?.innerProcessInstanceId
            detailValue.isShowEvaluation = record?.statusActionList?.includes('服务评价')
            setProjectOpen({ open: true, detailValue: detailValue, type: 'see' })
        })
    } else {
        setOtherDrawer({ 
            open: true, 
            id: record?.id, 
            processInstanceId: record?.processInstanceId, 
            innerProcessInstanceId: record?.innerProcessInstanceId, 
            processInstanceIdList: record?.processInstanceIdList,
            status: +record?.status,
            isShowEvaluation: record?.statusActionList?.includes('服务评价')
        })
    }
}

const Operations: React.FC<OperationsProps> = props => {
    const { record, setProjectOpen, setOtherDrawer, onReset, setApprovalView, openSingleEvaluation } = props
    const navigate = useNavigate()
    // 待接单 已接单 答复中 已驳回 已完结
    const seeList = [124, 130, 165, 23, 90]
    const consultType = record?.consultType == 1 ? 'productSelection' : 'other'
    // 跳转货期
    const linkDelivery = (consultType: number) => {
        getDetailConsult(record?.id).then(({ data }) => {
            let detailValue = data
            let technologyReply = detailValue?.technologyReply
            technologyReply.description = technologyReply?.instruction
            technologyReply.selectionReportFile = technologyReply?.selectionReport
            // 要删除的字段
            const deleteFields = [
                'updatedBy',
                'updatedTime',
                'technologyRequirement',
                'file',
                'consultTechnologyId',
                'consultTechnologyItemId',
                'id',
                'createdBy',
                'createdTime',
                'selectionReport'
            ]
            deleteFields.forEach(item => {
                delete technologyReply[item]
            })
            navigate(toPath('/consult/consult-order/delivery/create'), {
                state: {
                    // 货期3，货期+价格4
                    consultType: consultType,
                    //技术咨询单id
                    sourceId: detailValue?.id,
                    // 产品分类id
                    categoryId: detailValue?.technologyReply?.categoryId,
                    // 产品分类名称
                    categoryName: detailValue?.technologyReply?.series,
                    // 产品机型
                    model: detailValue?.technologyReply?.applicationModel,
                    // 产品机型id
                    commodityId: detailValue?.technologyReply?.applicationModelCommodityId,
                    // 项目id 
                    projectId: detailValue?.opptyProjectId,
                    // 工程详细说明
                    engineeringDescription: detailValue?.engineeringDescription,
                    // 答复信息
                    technologyReply: technologyReply
                }
            })
        })
    }
    const list = [
        // 测试
        {
            title: '审批',
            show: getBtnJurisdiction('/consult/consult-technology/approval'),
            onClick:() => {
                setApprovalView({
                    open: true,
                    businessKey: record?.id,
                    // processInstanceId: record?.todoTasks?.[0]?.processInstanceId,
                    // 有审批按钮的情况下，先拿列表里的innerprocessinstanceid，有就走内部审批，没有就拿processinstanceid，走管理端审批
                    processInstanceId: record?.innerProcessInstanceId || record?.processInstanceId,
                    innerProcessInstanceId: record?.innerProcessInstanceId,
                    todoTasks: record?.todoTasks,
                    VIEW_TEXT: '审批'
                })
            },
        },
        // 待接单 已接单 答复中 已驳回 已完结
        {
            title: '查看',
            show: getBtnJurisdiction('/consult/consult-technology/see'),
            onClick: () => {linkCheck(props)}
        },
        // 已驳回 
        {
            title: '修改后提交',
            show: getBtnJurisdiction('/consult/consult-technology/edit'),
            onClick: () => {
                navigate(toPath('/consult/consult-technology/edit'), { state: { type: consultType, id: record?.id, isRejected: true } })
            }
        },
        // 已完结
        {
            title: '再次咨询',
            show: getBtnJurisdiction('/consult/consult-technology/add'),
            onClick: () => {
                navigate(toPath('/consult/consult-technology/add'), { state: { type: consultType, id: record?.id, isReConsult: true } })
            }
        },
        // 待提交 进入编辑草稿
        {
            title: '编辑',
            show: getBtnJurisdiction('/consult/consult-technology/edit'),
            // 待修改算驳回不显示，新增和删除
            onClick: () => {
                navigate(toPath('/consult/consult-technology/edit'), { state: { type: consultType, id: record?.id, isRejected: +record?.status === 192 ? true : undefined} })
            }
        },
        // 待提交 删除该咨询单下的所有条目数据
        {
            title: '删除',
            show: getBtnJurisdiction('/consult/consult-technology/delete'),
            onClick: () => {
                //  删除接口，删除后请求列表，要添加列表方法
                deleteById(record?.id).then(() => {
                    message.success('删除成功')
                    onReset()
                })
            }
        },
        {
            title: '咨询货期',
            // show: +record?.status === 90 && record?.consultType === 1,
            // show: getBtnJurisdiction('/consult/consult-technology/delivery'),
            show: getBtnJurisdiction(CONSULT_ORDER_PERMISSION(CONSULT_PERMISSION_PREFIX).CREATE),
            // 来源类型1.全新发起 2.货期+价格 3.产品选型
            onClick: () => {
                linkDelivery(3)
            }
        },
        {
            title: '咨询价格',
            // show: +record?.status === 90 && record?.consultType === 1,
            // show: getBtnJurisdiction('/consult/consult-technology/price'),
            show: getBtnJurisdiction('/consult/consult-price/create'),
            onClick: () => {
                getConvertOrderPriceData(record?.id).then(({ data }) => {
                    let consultTechnologyReplyVO = data?.consultTechnologyReplyVO
                    navigate(toPath('/consult/consult-price/create'), {
                        state: {
                            item: {
                                ...consultTechnologyReplyVO,
                                consultCode: record?.code,
                                consultId: record?.id,
                                materialDetailList: data.replyPricingVOList,
                                referenceModelCommodityId: consultTechnologyReplyVO?.commodityId,
                                referenceModel: consultTechnologyReplyVO?.model,
                                referenceModelMaterialCode: consultTechnologyReplyVO?.commodityCode
                            },
                            // 项目id
                            opptyProjectId: data?.opptyProjectId,
                            opptyProjectCode: record?.opptyCode,
                            opptyProjectName: record?.opptyName
                        }
                    })
                })
            }
        },
        {
            title: '咨询货期+价格',
            // show: +record?.status === 90 && record?.consultType === 1,
            // show: getBtnJurisdiction('/consult/consult-technology/delivery-price'),
            show: getBtnJurisdiction(CONSULT_ORDER_PERMISSION(CONSULT_PERMISSION_PREFIX).CREATE),
            onClick: () => {
                linkDelivery(4)
            }
        },
        {
            title: '服务评价',
            show: getBtnJurisdiction('/consult/consult-technology/evaluation'),
            onClick: () => {
                openSingleEvaluation(record?.id)
            }
        }
    ].filter(e => e.show && record?.statusActionList?.includes(e.title))

    const operateWidth = list.length * 66 + (list.length - 1) * 8

    return (
        <div style={{ display: 'flex', gap: 16, width: operateWidth }}>
            {
                list.map((item, index) => {
                    return (
                        <span key={index}>
                            {item.title === '删除' ?
                                <Popconfirm title="确认删除?" onConfirm={item.onClick} >
                                    <Typography.Link style={{ marginRight: 8, color: '#F03C3C' }} >
                                        {item.title}
                                    </Typography.Link>
                                </Popconfirm>
                                :
                                <Typography.Link onClick={item.onClick} key={index} >
                                    {item.title}
                                </Typography.Link>}
                        </span>
                    )
                })
            }
        </div>
    )
}

// 表格
const tabColumns = ({
    setProjectOpen,
    setOtherDrawer,
    onReset,
    setApprovalView,
    openSingleEvaluation
}: {
    setProjectOpen: SetState<IProjectOpen>
    setOtherDrawer: SetState<IOtherDrawer>
    onReset: () => void
    setApprovalView: SetState<IApprovalView>
    openSingleEvaluation: (consultTechnologyId?: number | undefined) => void
}) => {
    const tabColumnss: ColumnsType<Columns> = [
        {
            title: '序号',
            dataIndex: 'index',
            render: (_, __, i) => i + 1,
            // width: 80,
            fixed: 'left'
        },
        {
            title: '操作',
            dataIndex: "oper",
            width: 400,
            fixed: 'left',
            render: (_, record, i) => {
                return (
                    <Operations 
                        record={record} 
                        setProjectOpen={setProjectOpen} 
                        setOtherDrawer={setOtherDrawer} 
                        onReset={onReset} 
                        setApprovalView={setApprovalView}
                        openSingleEvaluation={openSingleEvaluation}/>
                )
            }
        },
        {
            title: '状态',
            dataIndex: 'status',
            width: 160,
            render: (value, record) => {
                const text = dict?.consult_technology_status?.[value]
                // 答复中 状态后面要加todoTasks里面的assigneeName，做逗号拼接
                return (
                    <div
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            justifyContent: 'center'
                        }}
                    >
                        <div style={{ color: text && CONSULT_STATUS_COLOR?.[text], fontWeight: 600 }}>
                            {value ? dict?.consult_technology_status?.[value] : ''}
                        </div>
                        {/* 答复中 已接单*/}
                        {
                            // (value === 165 || value === 130) && record?.todoTasks?.[0].assigneeName ? (
                            // record?.todoTasks?.[0]?.assigneeName ? (
                            record?.todoTasks?.[0]?.taskName ? (
                                // <OverLine autoWidth overLine={1}>
                                <Popover
                                    content={
                                        <div>
                                            {/* <div style={{borderBottom:'1px solid #ecebf0'}}>审批处理人</div>
                                                                            <span>{record?.todoTasks?.map((item: { assigneeName: string }) => item.assigneeName).join('，')}</span> */}
                                            {record?.todoTasks?.[0]?.taskName}
                                        </div>
                                    }
                                    placement="topLeft"
                                >
                                    {/* <span style={{ fontSize: '12px', color: '#666666', overflow: "hidden", whiteSpace: 'nowrap', width: '100%', textOverflow: 'ellipsis' }}>
                                                                        {`(${record?.todoTasks?.map((item: { assigneeName: string }, index: number) => {
                                                                                return item?.assigneeName
                                                                        }).join('，')
                                                                    })`}</span> */}
                                    <span style={{ fontSize: '12px', color: '#666666', overflow: "hidden", whiteSpace: 'nowrap', width: '100%', textOverflow: 'ellipsis' }}>
                                        ({record?.todoTasks?.[0]?.taskName})
                                    </span>
                                </Popover>

                                // </OverLine>
                            ) : null}
                    </div>
                )
            }
            // render: (value) => {
            //     if(value){
            //         const text = dict?.consult_technology_status?.[value]
            //         if(text){
            //             return <span style={{ color: CONSULT_STATUS_COLOR?.[text]}}>{text}</span>
            //         }
            //     }
            //     return '--'

            // }
        },
        {
            title: '项目编号',
            width: 200,
            dataIndex: 'projectCode',
            render: (text) => {
                return text ? text : '/'
            }
        },
        {
            title: '项目名称',
            dataIndex: 'projectName',
            width: 200,
            render: (text) => {
                return text ? text : '/'
            }
        },
        {
			title: '咨询子单号',
			dataIndex: 'itemCode',
			width: 200,
			render: (text, record, index) => {
				return <AuthWrapper permissionId={'/consult/consult-technology/see'} key={index} fillers={<>{text ? text : '/'}</>}>
					<Typography.Link
						onClick={e => {
							e.stopPropagation()
							linkCheck({record, setProjectOpen, setOtherDrawer, onReset, setApprovalView, openSingleEvaluation})
						}}
					>
						{text ? text : '/'}
					</Typography.Link>
				</AuthWrapper>
			}
			
		},
        {
            title: '咨询单号',
            dataIndex: 'code',
            width: 160,
            render: (text) => {
                return text ? text : '/'
            }
        },

        {
            title: '咨询类型',
            dataIndex: 'consultType',
            width: 120,
            render: (text) => {
                return dict?.consult_technology_type?.[text]
            }
        },
        {
            title: '评价状态',
            dataIndex: 'evaluationStatus',
            hidden: !showEvaluationDom,
            width: 120,
            render: (text) => {
                return dict?.consult_technology_evaluation_status?.[text]
            }
        },
        {
            title: '产品系列',
            dataIndex: 'categoryNameList',
            width: 200,
            render: (text, record) => {
                // 产品系列和产品型号，可能有多个，categoryNameList、modelList，数组为空取单个，单个都没有用横杠
                let endText = '/'
                if (text?.length > 0) {
                    endText = text.join('，')
                } else {
                    endText = record?.categoryName ? record?.categoryName : '/'
                }
                return <OverLine overLine={1} autoWidth>{endText}</OverLine>
            }
        },
        {
            title: '产品型号',
            dataIndex: 'modelList',
            width: 200,
            render: (text, record) => {
                // 产品系列和产品型号，可能有多个，categoryNameList、modelList，数组为空取单个，单个都没有用横杠
                let endText = '/'
                if (text?.length > 0) {
                    endText = text.map((item: string | null) => {
                        if (item === null) {
                            item = '--'
                        }
                        return item
                    }).join('，')
                } else {
                    endText = record?.model ? record?.model : '--'
                }
                return <OverLine autoWidth>{endText}</OverLine>
            }
        },
        {
            title: '商机编号',
            dataIndex: 'opptyCode',
            width: 200,
            render: (text) => {
                return text ? text : '/'
            }
        },
        {
            title: '商机名称',
            dataIndex: 'opptyName',
            width: 200,
            render: (text) => {
                return text ? text : '/'
            }
        },
        {
            title: '预计金额（万）',
            width: 140,
            dataIndex: 'estimatedAmount',
            align: 'right',
            ellipsis: {
                showTitle: false
            },
            render: (val: number) => {
                return (
                    <Popover content={toPrice(val / 10000)} placement="topLeft">
                        {toPrice(val / 10000)}
                    </Popover>
                )
            }
        },
        {
            title: '项目状态',
            dataIndex: 'projectStatus',
            width: 120,
            render: (value) => {
                if (value) {
                    const text = dict?.oppty_project_status?.[value]
                    if (text) {
                        return <span style={{ color: CONSULT_PROJECT_STATUS_COLOR?.[text], fontWeight: 'bold' }}>{text}</span>
                    }
                }
                return '--'
            }
        },
        {
            title: '工程项目进展',
            dataIndex: 'projectProgress',
            width: 200,
            render: (text) => {
                return projectProgessDict?.[text]
            }
        },
        {
            title: '总部参与方式',
            dataIndex: 'participationMode',
            width: 200,
            render: (text) => {
                return <span>{participationModeOption?.find(i => i.value == text)?.label}</span>
            }
        },
        {
            title: '创建人',
            dataIndex: 'createdByName',
            width: 120,
            render: (text) => {
                return text
            }
        },
        {
            title: '所属公司',
            dataIndex: 'rootOrgName',
            width: 200,
            render: (text) => {
                return text
            }
        },
        {
            title: '创建时间',
            dataIndex: 'createdTime',
            width: 180,
            render: (text) => {
                return text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '/'
            }
        },
    ]
    return tabColumnss
}


export type { LocationState, Columns }
export { searchSchema, tabColumns, projectProgessDict, dict }