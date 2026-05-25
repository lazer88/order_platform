import { Schema, SchemaBase } from "@/components/form-render"
import { CN_BOOLEAN, CN_DEFAULT, REG_EXP } from "@/const"
import { ColumnsType, Tooltip } from '@shared/deps/antd'
import { ItemType } from "./interface"
import dayjs from '@shared/deps/dayjs'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { DictHandler, getDictInfo, } from "@/utils"
import _, { isBoolean, isNumber } from '@shared/deps/lodash'
import { } from "@/views/finance/price-apply/config"
import OverLine from "@/components/overLine"
import { showStringByLength } from "@/utils/common"
import { getOrderStatusColor } from "@/views/finance/price-apply/components/const"
import { ExclamationCircleOutlined } from "@ant-design/icons"
import modules from "./index.module.scss"

const dictMapKeyList = [
    'finance_price_application_scene_type',
    'finance_price_application_status',
    'finance_price_application_resource_category',
    'oppty_project_type',
    'oppty_cross_regional_approval_result',
    'commodity_attribute'
]

const dict = await getDictInfo(
    dictMapKeyList.toString(),
    false,
    ObjectMapStructure
)

const pagination = { page: 1, size: 10 }

const priceApplyReportsTabs: Record<string, string>[] = [
    { key: 'price-details', label: '价格明细报表', },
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
            widget: 'input',
            placeholder: '请输入商品型号',
            props: {
                allowClear: true,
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
        unusedQty: {
            title: '未用数量',
            type: 'string',
            hidden: true, // 0820 暂时屏蔽
            widget: 'UsedQty',
        },
        projectCodeAllLike: {
            type: 'string',
            title: '项目编号',
            max: 100,
            widget: 'input',
            placeholder: '请输入项目编号',
            props: {
                allowClear: true,
            }
        },
        isRenovationProject: {
            type: 'string',
            title: '是否改造项目',
            widget: 'select',
            placeholder: '请选择是否改造项目',
            props: {
                allowClear: true,
                options: [
                    { label: '是', value: 1 },
                    { label: '否', value: 0 }
                ]
            }
        },
        orderCodeAllLike: {
            type: 'string',
            title: '关联订单',
            max: 100,
            widget: 'input',
            placeholder: '请输入关联订单',
            props: {
                allowClear: true,
            }
        },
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
                title: '项目编号',
                width: 100,
                dataIndex: 'projectCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '项目名称',
                width: 220,
                dataIndex: 'projectName',
                render: (text: string) => text ? showStringByLength(text, 12) : '--'
            },
            {
                title: '是否改造项目',
                width: 150,
                dataIndex: 'isRenovationProject',
                render: (text: number) => isNumber(text)? text === 1 ? '是' : '否' : '--'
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
            // {
            //     title: '资源品类',
            //     width: 140,
            //     dataIndex: 'resourceCategory',
            //     render: (text: number) => text ? `${dict?.finance_price_application_resource_category?.[text.toString()]}` : '--'
            // },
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
                width: 100,
                title: '是否标品',
                dataIndex: 'attribute',
                render: (text: number) => {
                    const val = text ? dict?.commodity_attribute?.[text ?? ''] || '--' : '--'
                    const color = text == 1 ? '#503FA6' : text == 2 ? '#F1761C' : ''
                    return <span style={{ color, fontWeight: 'bold' }}>{val}</span>
                }
            },
            {
                title: '关联订单',
                width: 150,
                dataIndex: 'orderCode',
                render: (text: string) => text ? text : '--'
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
                render: (text: string, record: any) => <span >
                    <span style={{ marginRight: '6px' }}>{text ? text : '--'}</span>
                    {
                        (record.productionScheduleCode && text && record.productionScheduleCode !== record.productionCode) ?
                            <span className={modules.productionCodeTooltip} style={{ display: 'inline-block', width: '60px', color: '#F1761C' }}>
                                <Tooltip
                                    title={`原编码: ${record.productionScheduleCode}`}
                                    color="#ECECEC"
                                    classNames={{ root: modules.productionCodeTooltip, }}
                                    styles={{
                                        body: { color: '#333', width: '300px' },
                                    }}>
                                    <ExclamationCircleOutlined color='#F1761C' />
                                    <span style={{ marginLeft: '4px' }}>已变更</span>
                                </Tooltip>
                            </span>
                            : null
                    }
                </span>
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
                    const span = text ? <span style={{ color: getOrderStatusColor(text) }}>{dict.finance_price_application_status[text]}</span> : '--'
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
            // {
            //     title: '批复月份',
            //     width: 120,
            //     dataIndex: 'approvedMonth',
            //     render: (text, record) => text ? dayjs(text).format('YYYY-MM') : '--',
            //     sorter: (a, b) => {
            //         const aTime = +new Date(a.approvedDate)
            //         const bTime = +new Date(b.approvedDate)
            //         return aTime - bTime
            //     }
            // },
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
            // {
            //     title: '首次启用日期',
            //     dataIndex: 'firstEnableTime',
            //     width: 180,
            //     render: (text) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--',
            //     sorter: (a, b) => {
            //         const aTime = +new Date(a.firstEnableTime)
            //         const bTime = +new Date(b.firstEnableTime)
            //         return aTime - bTime
            //     }
            // },
            // {
            //     title: '首次启用人',
            //     width: 120,
            //     dataIndex: 'firstEnableByName',
            //     render: (text: string) => text ? text : '--'
            // },
        ],
    }

    return columnsList[tabs]
}

const getParamsTime = (val: string, type?: boolean) => dayjs(val).format('YYYY-MM-DD') + ` ${type ? '23:59:59' : '00:00:00'}`

export { pagination, getColumns, priceApplyReportsTabs, getProperties, getParamsTime }