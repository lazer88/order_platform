import { Schema, } from "@/components/form-render"
import { ColumnsType } from '@shared/deps/antd'
import { ItemType } from "./interface"
import dayjs from '@shared/deps/dayjs'
import { getDictInfo, ObjectMapStructure } from '@/utils/dict.handler'
import { showStringByLength } from "@/utils"
import _, { isBoolean, isNumber } from '@shared/deps/lodash'
import { getPriceStatusColor } from "@/views/finance/price-apply/config"
import OverLine from "@/components/overLine"
const dict = await getDictInfo(
    `finance_price_application_scene_type,finance_price_application_status,finance_price_application_scene_type,finance_price_application_resource_category,
    oppty_project_type,oppty_cross_regional_approval_result
    `,
    false,
    ObjectMapStructure
)
const pagination = { page: 1, size: 10 }

const priceApplyReportsTabs: Record<string, string>[] = [
    { key: 'price-details', label: '价格明细报表', },
    { key: 'order-tracking', label: '整单跟踪报表' },
    { key: 'price-approval', label: '价格审批监控报表', }
]

const lodashToFixed = (val: string | number) => _.round(Number(val), 2).toFixed(2)

const getProperties: (tabs: string) => Schema = tabs => {
    const inputList: Schema = {
        sceneTypeList: {
            type: 'string',
            title: '场景类型',
            widget: 'select',
            placeholder: '请选择场景类型',
            props: {
                mode: 'multiple',
                maxTagCount: 'responsive',
                optionFilterProp: 'label',
                allowClear: true,
                options: dict.map.finance_price_application_scene_type ?? []
            }
        },
        area: {
            type: 'string',
            title: '地区',
            max: 100,
            widget: 'input',
            placeholder: '请输入地区',
            props: {
                allowClear: true
            }
        },
        priceCodeAllLike: {
            type: 'string',
            title: '价格编号',
            max: 100,
            widget: 'input',
            placeholder: '请输入价格编号',
            props: {
                allowClear: true
            }
        },
        modelAllLike: {
            type: 'string',
            title: '商品型号',
            max: 100,
            hidden: tabs !== 'price-details',
            widget: 'input',
            placeholder: '请输入商品型号',
            props: {
                allowClear: true,
            }

        },
        projectCodeAllLike: {
            type: 'string',
            title: '项目编号',
            max: 100,
            hidden: tabs !== 'order-tracking',
            widget: 'input',
            placeholder: '请输入项目编号',
            props: {
                allowClear: true
            }
        },
        specialApproval: {
            type: 'string',
            title: '是否特批',
            widget: 'select',
            placeholder: '请选择是否特批',
            props: {
                allowClear: true,
                options: [
                    { label: '是', value: true },
                    { label: '否', value: false }
                ]
            }
        },
        statusList: {
            title: '状态',
            widget: 'select',
            type: 'array',
            placeholder: '请选择状态',
            colon: false,
            props: {
                mode: 'multiple',
                maxTagCount: 'responsive',
                optionFilterProp: 'label',
                allowClear: true,
                options: dict.map.finance_price_application_status ?? []
            }
        },
        applicationTime: {
            title: '申请日期',
            type: 'array',
            widget: 'dateRange'
        },
        startTime: {
            title: '批复日期',
            type: 'array',
            widget: 'dateRange'
        },
        unusedQty:{
            title: '未用数量',
            type: 'string',
            hidden: true, // 0820 暂时屏蔽
            widget: 'UsedQty',
        }
    }
    return inputList
}

const getColumns = (tabs: string) => {
    const columnsList: Record<string, ColumnsType<ItemType>> = {
        'price-details': [
            {
                width: 60,
                fixed: true,
                title: '序号',
                align: 'center',
                render: (value, obj, index) => index + 1
            },
            {
                title: '场景类型',
                width: 110,
                dataIndex: 'sceneType',
                render: (text: number) => text ? dict?.finance_price_application_scene_type[text] : '--'
            },
            {
                title: '地区',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '价格编号',
                width: 190,
                dataIndex: 'priceCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '项目名称',
                width: 220,
                dataIndex: 'projectName',
                render: (text: string) => text ? showStringByLength(text, 12) : '--'
            },
            {
                title: '商品型号',
                width: 180,
                dataIndex: 'commodityModel',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '单位',
                width: 70,
                dataIndex: 'unit',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '批复数量',
                width: 120,
                dataIndex: 'approvedQuantity',
                align: 'right',
                render: (text: string, record) => isNumber(text) ? text : '--'
            },
            {
                title: '批复单价(元)',
                width: 140,
                align: 'right',
                dataIndex: 'approvedUnitPrice',
                // 0820 暂时屏蔽
                // sorter: (a, b) => {
                //     return a.approvedUnitPrice - b.approvedUnitPrice
                // },
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '批复金额(元)',
                width: 120,
                align: 'right',
                dataIndex: 'approvedAmount',
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '已用数量',
                width: 100,
                align: 'right',
                dataIndex: 'usedQty',
                render: (text: string, record) => isNumber(text) ? text : '--'
            },
            {
                title: '已用金额(元)',
                width: 120,
                align: 'right',
                dataIndex: 'usedAmount',
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '未用数量',
                width: 100,
                dataIndex: 'unusedQty',
                align: 'right',
                render: (text: string, record) => isNumber(text) ? text : '--'
            },
            {
                title: '未用金额(元)',
                width: 120,
                align: 'right',
                dataIndex: 'unusedAmount',
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '申请数量',
                width: 100,
                dataIndex: 'applicationQuantity',
                align: 'right',
                render: (text: string, record) => isNumber(text) ? text : '--'
            },
            {
                title: '申请单价(元)',
                width: 120,
                dataIndex: 'applicationUnitPrice',
                align: 'right',
                render: (text: string) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '申请金额(元)',
                width: 120,
                dataIndex: 'applicationAmount',
                align: 'right',
                render: (text: string) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '资源品类',
                width: 140,
                dataIndex: 'resourceCategory',
                render: (text: number) => text ? `${dict?.finance_price_application_resource_category?.[text.toString()]}` : '--'
            },
            {
                title: '产品大类',
                width: 140,
                dataIndex: 'categoryBig',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品小类',
                width: 140,
                dataIndex: 'categorySmall',
                render: (text: string) => text ? text : '--'
            },
            {
                width: 250,
                title: '产品系列',
                dataIndex: 'series',
                render: (text: string) => text ? text : '--'
            },
            {
                width: 100,
                title: '是否特批',
                dataIndex: 'isSpecialApproval',
                render: (text: boolean) => isBoolean(text) ? text ? '是' : '否' : '--'
            },
            {
                width: 100,
                title: '是否定制',
                dataIndex: 'customization',
                render: (text: boolean) => isBoolean(text) ? text ? '是' : '否' : '--'
            },
            {
                title: '商品编码',
                width: 170,
                dataIndex: 'commodityCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '生产用编码',
                width: 300,
                dataIndex: 'productionCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '项目类型',
                width: 120,
                dataIndex: 'projectType',
                render: (text: string) => {
                    return text ? dict.oppty_project_type[text] : '--'
                }
            },
            {
                title: '业务科室',
                width: 150,
                dataIndex: 'correspondingBusinessDeptName',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '状态',
                width: 120,
                dataIndex: 'status',
                render: (text: number) => {
                    const span = text ? <span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>{dict.finance_price_application_status[text]}</span> : '--'
                    return span
                }
            },
            {
                title: '申请日期',
                width: 180,
                dataIndex: 'applicationTime',
                render: (text: number) => (
                    <>{text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'}</>
                ),
                sorter: (a, b) => {
                    const aTime = +new Date(a.applicationTime)
                    const bTime = +new Date(b.applicationTime)
                    return aTime - bTime
                }
            },
            {
                title: '批复日期',
                width: 180,
                dataIndex: 'approvedDate',
                render: (text, record) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.approvedDate)
                    const bTime = +new Date(b.approvedDate)
                    return aTime - bTime
                }
            },
            {
                title: '批复月份',
                width: 120,
                dataIndex: 'approvedMonth',
                render: (text, record) => text ? dayjs(text).format('YYYY-MM') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.approvedDate)
                    const bTime = +new Date(b.approvedDate)
                    return aTime - bTime
                }
            },
            {
                title: '有效截止日期',
                dataIndex: 'endTime',
                width: 180,
                render: (text, record) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.endTime)
                    const bTime = +new Date(b.endTime)
                    return aTime - bTime
                }
            },
            {
                title: '首次启用日期',
                dataIndex: 'firstEnableTime',
                width: 180,
                render: (text) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.firstEnableTime)
                    const bTime = +new Date(b.firstEnableTime)
                    return aTime - bTime
                }
            },
            {
                title: '首次启用人',
                width: 120,
                dataIndex: 'firstEnableByName',
                render: (text: string) => text ? text : '--'
            },
        ],
        'order-tracking': [
            {
                width: 60,
                fixed: true,
                title: '序号',
                align: 'center',
                render: (value, obj, index) => index + 1
            },
            {
                title: '场景类型',
                width: 110,
                dataIndex: 'sceneType',
                render: (text: number) => text ? dict?.finance_price_application_scene_type[text] : '--'
            },
            {
                title: '地区',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '价格编号',
                width: 190,
                dataIndex: 'priceCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '申请日期',
                width: 180,
                dataIndex: 'applicationTime',
                render: (text: number) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.applicationTime)
                    const bTime = +new Date(b.applicationTime)
                    return aTime - bTime
                }
            },
            {
                title: '批复日期',
                width: 180,
                dataIndex: 'approvedDate',
                render: (text, record) => text ? dayjs(record.approvedDate).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.approvedDate)
                    const bTime = +new Date(b.approvedDate)
                    return aTime - bTime
                }
            },
            {
                title: '批复月份',
                width: 120,
                dataIndex: 'approvedDate',
                render: (text, record) => text ? dayjs(record.approvedDate).format('YYYY-MM') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.approvedDate)
                    const bTime = +new Date(b.approvedDate)
                    return aTime - bTime
                }
            },
            {
                title: '首次启用日期',
                dataIndex: 'firstEnableTime',
                width: 180,
                render: (text) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.firstEnableTime)
                    const bTime = +new Date(b.firstEnableTime)
                    return aTime - bTime
                }
            },
            {
                title: '整单批复点位(%)(基于基准价)',
                width: 250,
                dataIndex: 'approvedPointByStandard',
                align: 'right',
                render: (text: number, record) => {
                    return isNumber(text) ? <span style={{ color: text > 0 ? '#45AF2E' : '#F03C3C' }}>{text}</span> : '--'
                }
            },
            {
                title: '整单批复总额(元)',
                width: 200,
                dataIndex: 'approvedTotalAmount',
                align: 'right',
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '是否特批',
                width: 100,
                dataIndex: 'isSpecialApproval',
                render: (text: boolean) => isBoolean(text) ? text ? '是' : '否' : '--'
            },
            {
                title: '客户名称',
                width: 170,
                dataIndex: 'customerName',
                render: (text: string) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
            },
            {
                title: '执行单位',
                width: 220,
                dataIndex: 'executiveSubject',
                render: (text: string) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
            },
            {
                title: '项目名称',
                width: 220,
                dataIndex: 'projectName',
                render: (text: string) => <OverLine overLine={1}>{text ? text : '--'}</OverLine>
            },
            {
                title: '项目编号',
                width: 220,
                dataIndex: 'projectCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '项目类型',
                width: 120,
                dataIndex: 'projectType',
                render: (text: string) => {
                    return text ? dict.oppty_project_type[text] : '--'
                }
            },
            {
                title: '跨区结果',
                width: 120,
                dataIndex: 'crossRegionApproveResult',
                render: (text: string) => {
                    return text ? dict?.oppty_cross_regional_approval_result?.[text] : '--'
                }
            },
            {
                title: '业务科室',
                width: 150,
                dataIndex: 'correspondingBusinessDeptName',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '工程合同总造价(元)',
                width: 150,
                align: 'right',
                dataIndex: 'engineeringContractTotalCost',
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '投标设备总价(元)',
                width: 150,
                dataIndex: 'bidTotalPrice',
                align: 'right',
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '安装费(元)',
                width: 150,
                dataIndex: 'installationFee',
                align: 'right',
                render: (text: string, record) => isNumber(text) ? `￥${lodashToFixed(text)}` : '--'
            },
            {
                title: '合同',
                width: 100,
                dataIndex: 'contractSituation',
                render: (text: boolean) => isBoolean(text) ? text ? '有' : '无' : '--'
            },
            {
                title: '产品大类',
                width: 140,
                dataIndex: 'categoryBig',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '状态',
                width: 120,
                dataIndex: 'status',
                render: (text: number) => {
                    const span = text ? <span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>{dict.finance_price_application_status[text]}</span> : '--'
                    return span
                }
            },
        ],
        'price-approval': [
            {
                width: 60,
                fixed: true,
                title: '序号',
                align: 'center',
                render: (value, obj, index) => index + 1
            },
            {
                title: '场景类型',
                width: 110,
                dataIndex: 'sceneType',
                render: (text: number) => text ? dict?.finance_price_application_scene_type[text] : '--'
            },
            {
                title: '地区',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '价格编号',
                width: 190,
                dataIndex: 'priceCode',
                render: (text: string) => text ? text : '--'
            },
            {
                width: 100,
                title: '是否特批',
                dataIndex: 'isSpecialApproval',
                render: (text: boolean) => isBoolean(text) ? text ? '是' : '否' : '--'
            },
            {
                title: '状态',
                width: 120,
                dataIndex: 'status',
                render: (text: number) => {
                    const span = text ? <span style={{ color: getPriceStatusColor(text), fontWeight: 'bold' }}>{dict.finance_price_application_status[text]}</span> : '--'
                    return span
                }
            },
            {
                title: '申请日期',
                width: 180,
                dataIndex: 'applicationTime',
                render: (text: number) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.applicationTime)
                    const bTime = +new Date(b.applicationTime)
                    return aTime - bTime
                }
            },
            {
                title: '批复日期',
                width: 180,
                dataIndex: 'approvedDate',
                render: (text, record) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
                sorter: (a, b) => {
                    const aTime = +new Date(a.approvedDate)
                    const bTime = +new Date(b.approvedDate)
                    return aTime - bTime
                }
            },
            {
                title: '审批总时长(天)',
                width: 150,
                dataIndex: 'totalApprovalTime',
                align: 'right',
                render: (text: number) => isNumber(text) ? text : '--'
            },
        ]
    }
    
    return columnsList[tabs]
}


export { pagination, getColumns, priceApplyReportsTabs, getProperties }