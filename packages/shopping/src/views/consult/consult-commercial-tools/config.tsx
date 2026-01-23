import AuthWrapper from "@/components/auth-wrapper";
import { Schema } from "@/components/form-render";
import { DictHandler, getBtnJurisdiction, toPrice } from "@/utils/common";
import { ObjectMapStructure } from "@/utils/dict.handler";
import { ColumnsType, message, Popconfirm, Popover, Typography } from "@shared/deps/antd";
import dayjs from "@shared/deps/dayjs";
import OverLine from "@shared/src/components/overLine";
import { useNavigate } from "react-router-dom";
import { CONSULT_PROJECT_STATUS_COLOR } from "../consult-order/delivery/order-delivery/config";
import { SetState } from "@shared/deps/ahooks";
import { IProjectOpen, IReplyDTO } from "./interface";
import { consultCommercialToolDeleteById, getViewConsultCommercialToolDetail } from "@/api/consult/commercial-tool";

type Columns = {
    categoryName?: string
    model?: string
    id: number
    todoTasks?: any
    statusActionList?: string[]
}

const keys = `consult_commodity_unit,consult_reply_module_type,consult_commercial_tool_type,consult_commercial_tool_status,oppty_project_type,oppty_project_status,oppty_participation_mode,consult_market_conditions,consult_fixed_or_variable_frequency,consult_product_type,consult_sku_code_application_status,consult_commercial_tool_root_org_whitelist_config`
const dict = await DictHandler(keys, {
    structure: ObjectMapStructure
})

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

// 咨询单状态颜色
export const CONSULT_COMMERCIAL_TOOLS_STATUS_COLOR: Record<string, string> = {
    待接单: '#F3B617',
    已接单: '#45AF2E',
    已完结: '#B0AEB9',
    已驳回: '#F03C3C',
    待提交: '#503FA6',
    答复中: '#503FA6',
    待确认: '#f3b715',
    待修改: '#F03C3C',
    已完结不可接单: '#B0AEB9',
}

interface OperationsProps {
    record: any
    setProjectOpen: SetState<IProjectOpen>
    // setOtherDrawer: SetState<IOtherDrawer>
    onReset: () => void
    // setApprovalView: SetState<IApprovalView>
}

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
    status: {
        type: 'number',
        title: '单据状态',
        placeholder: '请选择单据状态',
        widget: 'select',
        props: {
            allowClear: true,
            options: dict?.map?.consult_commercial_tool_status ?? []
        }
    },
    consultType: {
        title: '咨询类型',
        type: 'number',
        placeholder: '请选择咨询类型',
        widget: 'select',
        props: {
            allowClear: true,
            options: dict?.map?.consult_commercial_tool_type ?? [],
            // options: []
        }
    },
    projectNameLike: {
        title: '项目名称',
        placeholder: '请输入项目名称',
        type: 'string',
        max: 255
    },
    skuCodeApplyStatus: {
        title: '成品码申请状态',
        type: 'number',
        placeholder: '请选择',
        widget: 'select',
        props: {
            allowClear: true,
            options: dict?.map?.consult_sku_code_application_status ?? [],
            // options: []
        }
    },
    // try: {
    //     title: '成品码申请状态',
    //     widget: 'rate',
    // }
}

const linkCheck = (props: OperationsProps) => {
    const { record, setProjectOpen, onReset } = props
    getViewConsultCommercialToolDetail(record?.id).then(({ data }) => {
        setProjectOpen({
            open: true,
            detailValue: {
                ...data,
                processInstanceId: record?.processInstanceId,
                processInstanceIdList: record?.processInstanceIdList,
                replyVOList: data?.replyVOList?.reverse()
                // replyVOList: [
                //     {
                //         "id": 21,
                //         "consultCommercialToolId": 7,
                //         "consultCommercialToolItemId": 8,
                //         "replyModule": 4,
                //         "replyContent": "管理科",
                //         "file": "[{\"fileName\":\"批量导入模板 (11).xlsx\",\"fileUrl\":\"https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2026-01-21/6c4c73ee7a2040e7a26ac27e6f1ae902.批量导入模板 (11).xlsx\"}]",
                //         "createdTime": null,
                //         "updatedTime": null,
                //         "createdBy": null,
                //         "updatedBy": null,
                //         "remark": null,
                //         "materialItemVOList": [
                //             {
                //                 "id": 8,
                //                 "consultCommercialToolId": 7,
                //                 "consultCommercialToolItemId": 8,
                //                 "consultCommercialToolReplyId": 21,
                //                 "commodityInstockStatus": 0,
                //                 "categoryId": 92904,
                //                 "categoryPathName": "工程辅材/工程辅材/工程辅材",
                //                 "model": "1",
                //                 "qty": 1,
                //                 "unit": 1,
                //                 "commodityCode": "400",
                //                 "purchaseCode": "998",
                //                 "brand": "厂家",
                //                 "createdTime": null,
                //                 "updatedTime": null,
                //                 "createdBy": null,
                //                 "updatedBy": null
                //             }
                //         ]
                //     },
                //     {
                //         "id": 18,
                //         "consultCommercialToolId": 7,
                //         "consultCommercialToolItemId": 8,
                //         "replyModule": 2,
                //         "replyContent": "额发顺丰啊",
                //         "file": null,
                //         "createdTime": null,
                //         "updatedTime": null,
                //         "createdBy": null,
                //         "updatedBy": null,
                //         "remark": null,
                //         "materialItemVOList": null
                //     },
                //     {
                //         "id": 17,
                //         "consultCommercialToolId": 7,
                //         "consultCommercialToolItemId": 8,
                //         "replyModule": 1,
                //         "replyContent": "饿饿发",
                //         "file": "[{\"fileName\":\"批量导入模板 (11).xlsx\",\"fileUrl\":\"https://yxythpt.oss-cn-shenzhen.aliyuncs.com/2026-01-21/40b71895bf204c9d98dfe0c23c5bebab.批量导入模板 (11).xlsx\"}]",
                //         "createdTime": null,
                //         "updatedTime": null,
                //         "createdBy": null,
                //         "updatedBy": null,
                //         "remark": null,
                //         "materialItemVOList": null
                //     }
                // ]
            },
            type: 'see'
        })
    })
}

const Operations: React.FC<OperationsProps> = props => {
    const { record, setProjectOpen, onReset } = props
    const navigate = useNavigate()
    // 待接单 已接单 答复中 已驳回 已完结
    const seeList = [124, 130, 165, 23, 90]
    const list = [
        // 待接单 已接单 答复中 已驳回 已完结
        {
            title: '查看',
            show: getBtnJurisdiction('/consult/consult-commercial-tools/see'),
            onClick: () => { linkCheck(props) }
        },
        // 已驳回 
        {
            title: '修改后提交',
            show: getBtnJurisdiction('/consult/consult-commercial-tools/edit'),
            onClick: () => {
                navigate(`/consult/consult-commercial-tools/edit`, { state: { id: record?.id, isRejected: true, type: record?.consultType, code: record?.code } })
            }
        },
        // 已完结
        {
            title: '再次咨询',
            show: getBtnJurisdiction('/consult/consult-commercial-tools/add'),
            onClick: () => {
                navigate(`/consult/consult-commercial-tools/add`, { state: { id: record?.id, isReConsult: true, type: record?.consultType } })
            }
        },
        // 待提交 进入编辑草稿
        {
            title: '编辑',
            show: getBtnJurisdiction('/consult/consult-commercial-tools/edit'),
            // 待修改算驳回不显示，新增和删除
            onClick: () => {
                navigate(`/consult/consult-commercial-tools/edit`, { state: { id: record?.id, isRejected: +record?.status === 192 ? true : undefined, type: record?.consultType } })
            }
        },
        // 待提交 删除该咨询单下的所有条目数据
        {
            title: '删除',
            show: getBtnJurisdiction('/consult/consult-commercial-tools/delete'),
            onClick: () => {
                //  删除接口，删除后请求列表，要添加列表方法
                consultCommercialToolDeleteById(record?.id).then(() => {
                    message.success('删除成功')
                    onReset()
                })
            }
        },
        {
            title: '申请成品码',
            show: getBtnJurisdiction('/consult/consult-commercial-tools/apply'),
            onClick: () => {
                navigate('/consult/consult-sku-apply/apply', {
                    state: {
                        id: record.id,
                        consultProjectId: record?.opptyProjectId,
                        isToolApply: true,
                        consultType: record?.consultType,
                    }
                })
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

const tabColumns = ({
    setProjectOpen,
    onReset
}: {
    setProjectOpen: SetState<IProjectOpen>
    onReset: () => void
}) => {
    const columns: ColumnsType<Columns> = [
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
            width: 340,
            fixed: 'left',
            render: (_, record, i) => {
                return (
                    <Operations record={record} setProjectOpen={setProjectOpen} onReset={onReset} />
                )
            }
        },
        {
            title: '状态',
            dataIndex: 'status',
            width: 160,
            render: (value, record) => {
                const text = dict?.consult_commercial_tool_status?.[value]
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
                        <div style={{ color: text && CONSULT_COMMERCIAL_TOOLS_STATUS_COLOR?.[text], fontWeight: 600 }}>
                            {value ? dict?.consult_commercial_tool_status?.[value] : ''}
                        </div>
                        {/* 答复中 已接单*/}
                        {
                            record?.todoTasks?.[0]?.taskName ? (
                                <Popover
                                    content={
                                        <div>
                                            {record?.todoTasks?.[0]?.taskName}
                                        </div>
                                    }
                                    placement="topLeft"
                                >
                                    <span style={{ fontSize: '12px', color: '#666666', overflow: "hidden", whiteSpace: 'nowrap', width: '100%', textOverflow: 'ellipsis' }}>
                                        ({record?.todoTasks?.[0]?.taskName})
                                    </span>
                                </Popover>
                            ) : null}
                    </div>
                )
            }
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
            title: '成品码申请状态',
            dataIndex: 'cpmsqzt',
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
                return <AuthWrapper permissionId={'/consult/consult-commercial-tools/see'} key={index} fillers={<>{text ? text : '/'}</>}>
                    <Typography.Link
                        onClick={e => {
                            e.stopPropagation()
                            linkCheck({ record, setProjectOpen, onReset })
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
                return dict?.consult_commercial_tool_type?.[text]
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
    return columns
}

const replyDTOColumns: ColumnsType<IReplyDTO> = [
    {
        width: 70,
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
        width: 200,
    },
    {
        title: '商品型号',
        dataIndex: 'model',
        width: 120,
    },
    {
        title: '数量',
        dataIndex: 'qty',
        width: 120,
    },
    {
        title: '单位',
        dataIndex: 'unit',
        width: 120,
        render: (value, record) => {
            return dict?.consult_commodity_unit?.[value]
        }
    },
    {
        title: <div>商品编码 <span style={{ fontWeight: 'normal' }}>即400编码</span></div>,
        dataIndex: 'commodityCode',
        width: 120,
    },
    {
        title: <div>采购编码 <span style={{ fontWeight: 'normal' }}>即998编码</span></div>,
        dataIndex: 'commodityCode',
        width: 120,
    },
    {
        title: '厂家',
        dataIndex: 'brand',
        width: 120,
    },
]

type ApprovalColumns = {
    processedByOrgPath: string
	id: number
}

const approvalTabColumns: ColumnsType<ApprovalColumns> = [
    {
        title: '序号',
        dataIndex: 'index',
        render: (_, __, i) => i +1,
        fixed: 'left'
    },
    {
        title: '处理人',
        dataIndex: 'processedByName',
        render: (text, record) => {
            return <span>{`${text}（${record?.processedByOrgPath}）`}</span>
        },
    },
    {
        title: '处理时间',
        dataIndex: 'createdTime',
        render: text => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
        title: '动作',
        dataIndex: 'actionType',
        render: (text: number) => {
            // 	动作类型（1-接单，2-驳回，3-完结，4-指派）
            const actionColor: Record<string, string> = {
                '接单': '#503FA6',
                '驳回': '#F03C3C',
                '完结': '#45AF2E',
                '指派': '#503FA6',
            }
            const actionList: Record<number, string> = {
                1: '接单',
                2: '驳回',
                3: '完结',
                4: '指派',
            }
            return text && <span style={{ color: actionColor?.[actionList?.[text]] , fontWeight: 600}}>{actionList?.[text]}</span>
        },
    },
    {
        title: '描述',
        dataIndex: 'description',
        render: text => text,
    },
]

export type { Columns }
export { tabColumns, dict, replyDTOColumns, approvalTabColumns }

