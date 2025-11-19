import { Schema } from '@/components/form-render'
import { ColumnsType } from '@shared/deps/antd'
import { ItemType } from './interface'
import dayjs from '@shared/deps/dayjs'
import DictHandler, { STRUCTURE } from '@/utils/dict.handler'
import { showStringByLength } from '@/utils'
import _, { isBoolean, isNumber } from '@shared/deps/lodash'
import OverLine from '@/components/overLine'
const dict = await DictHandler(
    `oppty_participation_mode,oppty_project_type,consult_order_delivery_status,oppty_project_type,consult_product_type,consult_fixed_or_variable_frequency,channel_commercial_area_location,consult_market_conditions`,
    { structure: STRUCTURE.OBJECT_MAP }
)
const pagination = { page: 1, size: 10 }

const priceApplyReportsTabs: Record<string, string>[] = [
    { key: 'common-machine', label: '普通机组报表' },
    { key: 'water-machine', label: '水机报表' },
    { key: 'futures-consult', label: '货期咨询单审批报表' }
]
const defaultValue: Partial<{ orderTime: string[]; ofbp?: string }> = {
    orderTime: [
        `${dayjs().subtract(6, 'month').format('YYYY-MM-DD')} 00:00:00`,
        `${dayjs().endOf('day').format('YYYY-MM-DD')} 23:59:59`
    ]
}
//   const disabledDate = (current: any) => {
//     if (!dates) {
//       return false;
//     }
//     const tooLate = dates[0] && current.diff(dates[0], 'days') > 7;
//     const tooEarly = dates[1] && dates[1].diff(current, 'days') > 7;
//     return !!tooEarly || !!tooLate;
//   };
const lodashToFixed = (val: string | number) => _.round(Number(val), 2).toFixed(2)

const getProperties: (tabs: string, cateOptions: any) => Schema = (tabs, cateOptions) => {
    const inputList: Schema = {
        codeAllLike: {
            type: 'string',
            title: '咨询单号',
            widget: 'input',
            max: 255,
            placeholder: '请输入',
            props: {
                allowClear: true
            }
        },
        executiveSubjectNameAllLike: {
            type: 'string',
            title: '执行单位',
            widget: 'input',
            max: 255,
            placeholder: '请输入',
            props: {
                allowClear: true
            }
        },
        opptyProjectCodeLike: {
            type: 'string',
            title: '项目编号',
            max: 255,
            widget: 'input',
            placeholder: '请输入',
            props: {
                allowClear: true
            }
        },
        projectNameLike: {
            type: 'string',
            title: '项目名称',
            max: 255,
            // hidden: tabs !== 'common-machine',
            widget: 'input',
            placeholder: '请输入',
            props: {
                allowClear: true
            }
        },
        statusList: {
            type: 'array',
            title: '单据状态',
            // hidden: tabs !== 'water-machine',
            widget: 'select',
            placeholder: '请选择',
            props: {
                mode: 'multiple',
                options: dict?.map?.consult_order_delivery_status ?? [],
                allowClear: true
            }
        },
        areaLocation: {
            type: 'array',
            title: '咨询区域',
            widget: 'select',
            placeholder: '请选择',
            props: {
                allowClear: true,
                mode: 'multiple',
                options: [
                    { label: '总部', value: '总部' },
                    ...(dict?.map?.channel_commercial_area_location?.map(v => ({ ...v, value: v.label })) ?? [])
                ]
            }
        },
        categoryIds: {
            title: '产品系列',
            widget: 'cascader',
            type: 'array',
            placeholder: '请选择',
            props: {
                multiple: true,
                options: cateOptions ?? [],
                fieldNames: {
                    label: 'name',
                    value: 'key',
                    children: 'children'
                },
                style: { width: '100%' },
                showCheckedStrategy: 'SHOW_CHILD',
                maxTagCount: 'responsive',
                displayRender: (label: string[]) => label.join('/')
            }
        },
        model: {
            type: 'string',
            title: '产品型号',
            placeholder: '请输入型号',
            // rules: CN_BOOLEAN,
            props: {
                allowClear: true,
                maxLength: 255
            }
        },
        consultTime: {
            title: '咨询时间',
            type: 'array',
            placeholder: '请选择',
            widget: 'dateRangePlus',
            defaultValue: defaultValue?.orderTime,
            props: {
                cycle: 12,
                cycleUnit: 'month'
            }
        },
        productType: {
            title: '产品类型',
            type: 'array',
            widget: 'select',
            placeholder: '请选择产品类型',
            hidden: tabs !== 'futures-consult',
            props: {
                options: dict?.map?.consult_product_type ?? []
            }
        }
    }
    return inputList
}
export const statusColor: Record<number, string> = {
    21: '#F3B617', //待提交
    124: '#F3B617', //待接单
    130: '#45AF2E', //已接单
    165: '#503FA6', //答复中
    23: '#F03C3C', //已驳回
    90: '#B0AEB9' //已完结
}
const getColumns = (tabs: string) => {
    const columnsList: Record<string, ColumnsType<ItemType>> = {
        'common-machine': [
            {
                width: 60,
                fixed: true,
                title: '序号',
                align: 'center',
                render: (value, obj, index) => index + 1
            },
            {
                title: '咨询单号',
                width: 110,
                dataIndex: 'code',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询地区',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询时间',
                width: 190,
                dataIndex: 'applicationTime',
                render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
            },
            {
                title: '单据状态',
                width: 220,
                dataIndex: 'status',
                render: (text: number) =>
                    text ? (
                        <span style={{ color: statusColor?.[text], fontWeight: 600 }}>
                            {dict?.consult_order_delivery_status?.[text]}
                        </span>
                    ) : (
                        '--'
                    )
            },
            {
                title: '项目名称',
                width: 180,
                dataIndex: 'projectName',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '项目编号',
                width: 130,
                dataIndex: 'projectCode',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '总部参与方式',
                width: 120,
                dataIndex: 'participationMode',
                render: (v, _, index) => {
                    return dict?.oppty_participation_mode?.[v] ?? '--'
                }
            },
            {
                title: '项目类型',
                width: 140,
                dataIndex: 'projectType',
                render: (text: string) => {
                    return text ? dict?.oppty_project_type?.[text] : '--'
                }
            },
            {
                title: '咨询系列',
                width: 120,
                dataIndex: 'categoryBig'
            },
            {
                title: '咨询机型',
                width: 100,
                dataIndex: 'model',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询数量',
                width: 120,
                dataIndex: 'qty',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '非标点',
                width: 100,
                dataIndex: 'nonstandardPointItemName',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '非标点说明',
                width: 120,
                dataIndex: 'nonstandardPointExplain',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询机型市场情况',
                width: 100,
                dataIndex: 'marketConditions',
                render: (text: string) => (text ? dict?.consult_market_conditions?.[text] : '--')
            },
            {
                title: '机组使用情况',
                width: 120,
                dataIndex: 'usageEnvName',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '机组使用场合',
                width: 120,
                dataIndex: 'usageScenariosName',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '可能存在的腐蚀物质',
                width: 140,
                dataIndex: 'corrosiveSubstancesName',
                render: (text: number) => (text ? text : '--')
            },
            {
                title: '厂内是否可以接单',
                width: 140,
                dataIndex: 'satisfyReceiveCondition',
                render: (text: string) =>
                    text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--'
            },
            {
                title: '产品类型',
                width: 140,
                dataIndex: 'productType',
                render: (text: string) => (text ? dict?.consult_product_type?.[text] : '--')
            },
            {
                title: '产品系列',
                width: 150,
                dataIndex: 'series',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '申请型号',
                width: 100,
                dataIndex: 'applicationModel',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '参考型号',
                width: 140,
                dataIndex: 'referenceModel',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '参考型号物料编码',
                width: 140,
                dataIndex: 'referenceModelMaterialCode',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '说明',
                width: 150,
                dataIndex: 'description',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '交货周期',
                width: 120,
                dataIndex: 'deliveryCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '长线物料开发周期(天)',
                width: 150,
                dataIndex: 'longTermDevCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '图文明细开发周期(天)',
                width: 150,
                dataIndex: 'graphicAndTextDevCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '长线采购周期(天)',
                width: 150,
                dataIndex: 'longTermProcurementCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '整机生产周期(天)',
                width: 150,
                dataIndex: 'wholeMachineProductionCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '联系人',
                width: 120,
                dataIndex: 'applicationPerson',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '执行单位',
                dataIndex: 'executiveSubject',
                width: 180,
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '接单时间',
                width: 120,
                dataIndex: 'takeOrderTime',
                render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
            }
        ],
        'water-machine': [
            {
                width: 60,
                fixed: true,
                title: '序号',
                align: 'center',
                render: (value, obj, index) => index + 1
            },
            {
                title: '咨询单号',
                width: 110,
                dataIndex: 'code',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询地区',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询时间',
                width: 190,
                dataIndex: 'applicationTime',
                render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
            },
            {
                title: '单据状态',
                width: 220,
                dataIndex: 'status',
                render: (text: number) =>
                    text ? (
                        <span style={{ color: statusColor?.[text], fontWeight: 600 }}>
                            {dict?.consult_order_delivery_status?.[text]}
                        </span>
                    ) : (
                        '--'
                    )
            },
            {
                title: '项目名称',
                width: 180,
                dataIndex: 'projectName',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '项目编号',
                width: 130,
                dataIndex: 'projectCode',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '总部参与方式',
                width: 120,
                dataIndex: 'participationMode',
                render: (v, _, index) => {
                    return dict?.oppty_participation_mode?.[v] ?? '--'
                }
            },
            {
                title: '项目类型',
                width: 140,
                dataIndex: 'projectType',
                render: (text: string) => {
                    return text ? dict?.oppty_project_type?.[text] : '--'
                }
            },
            {
                title: '咨询系列',
                width: 120,
                dataIndex: 'categoryBig'
            },
            {
                title: '咨询机型',
                width: 100,
                dataIndex: 'model',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询机型市场情况',
                width: 120,
                dataIndex: 'marketConditions',
                render: (text: string) => (text ? dict?.consult_market_conditions?.[text] : '--')
            },
            {
                title: '咨询数量',
                width: 100,
                dataIndex: 'qty',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '定频或者变频',
                width: 120,
                dataIndex: 'fixedOrVariableFrequency',
                render: (text: string) => (text ? dict?.consult_fixed_or_variable_frequency?.[text] : '--')
            },
            {
                title: '制冷工况',
                width: 100,
                dataIndex: 'refrigerationConditions',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '制热工况',
                width: 120,
                dataIndex: 'heatingConditions',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '环境工况',
                width: 120,
                dataIndex: 'envConditions',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '环境温度',
                width: 140,
                dataIndex: 'ambientTemperature',
                render: (text: number) => (text ? text : '--')
            },
            {
                title: '是否有强满足项',
                width: 140,
                dataIndex: 'isMandatoryFulfillmentItem',
                render: (text: string) => (text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--')
            },
            // {
            //     title: '非标点',
            //     width: 140,
            //     dataIndex: 'nonstandardDescription',
            //     render: (text: string) => (text ? text : '--')
            // },
            {
                title: '非标点说明',
                width: 120,
                dataIndex: 'nonstandardPointExplain',
                render: (text: string) => (text ? showStringByLength(text, 50) : '--')
            },
            {
                title: '厂内是否可以接单',
                width: 140,
                dataIndex: 'satisfyReceiveCondition',
                render: (text: string) =>
                    text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--'
            },
            {
                title: '产品类型',
                width: 140,
                dataIndex: 'productType',
                render: (text: string) => (text ? dict?.consult_product_type?.[text] : '--')
            },
            {
                title: '产品系列',
                width: 150,
                dataIndex: 'series',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '申请型号',
                width: 100,
                dataIndex: 'applicationModel',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '参考型号',
                width: 140,
                dataIndex: 'referenceModel',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '参考型号物料编码',
                width: 140,
                dataIndex: 'referenceModelMaterialCode',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '交货周期',
                width: 120,
                dataIndex: 'deliveryCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '压缩机是否非标',
                width: 150,
                dataIndex: 'isCompressorNonstandard',
                render: (text: string) => (text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--')
            },
            {
                title: '压缩机非标描述',
                width: 150,
                dataIndex: 'compressorNonstandardDesc',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '变频器是否非标',
                width: 150,
                dataIndex: 'isInverterNonstandard',
                render: (text: string) => (text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--')
            },
            {
                title: '变频器非标描述',
                width: 150,
                dataIndex: 'inverterNonstandardDesc',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '壳管是否非标',
                width: 150,
                dataIndex: 'isShellNonstandard',
                render: (text: string) => (text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--')
            },
            {
                title: '壳管非标描述',
                width: 150,
                dataIndex: 'shellNonstandardDesc',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '长线物料开发周期(天)',
                width: 150,
                dataIndex: 'longTermDevCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '图文明细开发周期(天)',
                width: 150,
                dataIndex: 'graphicAndTextDevCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '压缩机采购周期(天)',
                width: 150,
                dataIndex: 'compressorProcurementCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '壳管采购周期(天)',
                width: 150,
                dataIndex: 'shellProcurementCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '变频器采购周期(天)',
                width: 150,
                dataIndex: 'inverterProcurementCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '压缩机是否有库存',
                width: 150,
                dataIndex: 'isCompressorStock',
                render: (text: string) => (text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--')
            },
            {
                title: '压缩机的生产天数(天)',
                width: 150,
                dataIndex: 'compressorProductionDays',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '整机生产周期(天)',
                width: 150,
                dataIndex: 'wholeMachineProductionCycle',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '联系人',
                dataIndex: 'applicationPerson',
                width: 180,
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '执行单位',
                dataIndex: 'executiveSubject',
                width: 180,
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '接单时间',
                width: 120,
                dataIndex: 'takeOrderTime',
                render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
            }
        ],
        'futures-consult': [
            {
                width: 60,
                fixed: true,
                title: '序号',
                align: 'center',
                render: (value, obj, index) => index + 1
            },
            {
                title: '咨询单号',
                width: 110,
                dataIndex: 'code',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询ID',
                width: 100,
                dataIndex: 'itemCode',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询区域',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询时间',
                width: 190,
                dataIndex: 'applicationTime',
                render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
            },
            {
                title: '单据状态',
                width: 120,
                dataIndex: 'status',
                render: (text: number) =>
                    text ? (
                        <span style={{ color: statusColor?.[text], fontWeight: 600 }}>
                            {dict?.consult_order_delivery_status?.[text]}
                        </span>
                    ) : (
                        '--'
                    )
            },
            {
                title: '项目名称',
                width: 120,
                dataIndex: 'projectName'
            },
            {
                title: '项目编号',
                width: 120,
                dataIndex: 'projectCode'
            },
            {
                title: '说明',
                width: 120,
                dataIndex: 'description',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询系列',
                width: 120,
                dataIndex: 'categoryBig'
            },
            {
                title: '咨询机型',
                width: 100,
                dataIndex: 'model',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '咨询数量',
                width: 120,
                dataIndex: 'qty',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '产品类型',
                width: 140,
                dataIndex: 'productType',
                render: (text: string) => (text ? dict?.consult_product_type?.[text] : '--')
            },
            {
                title: '产品系列',
                width: 150,
                dataIndex: 'series',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '产品型号',
                width: 100,
                dataIndex: 'model',
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '厂内是否可以接单',
                width: 140,
                dataIndex: 'satisfyReceiveCondition',
                render: (text: string) =>
                    text?.toString() === '0' ? '否' : text?.toString() === '1' ? '是' : '--'
            },
            {
                title: '联系人',
                dataIndex: 'applicationPerson',
                width: 180,
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '执行单位',
                dataIndex: 'executiveSubject',
                width: 180,
                render: (text: string) => (text ? text : '--')
            },
            {
                title: '接单时间',
                width: 120,
                dataIndex: 'takeOrderTime',
                render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
            },
            {
                title: '完结时间',
                width: 120,
                dataIndex: 'finishTime',
                render: (text: string) => (text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--')
            },
            {
                title: '咨询单审批时长(小时)',
                width: 160,
                align: 'right',
                dataIndex: 'totalTimeConsumingStr'
            }
            // {
            //     title: '技术部审批时长(小时)',
            //     width: 160,
            //     dataIndex: 'technologyApprovalTime',
            // },
            // {
            //     title: '商经部审批时长(小时)',
            //     width: 160,
            //     dataIndex: 'businessApprovalTime',
            // },
            // {
            //     title: '采购项目管理员审批时长(小时)',
            //     width: 160,
            //     dataIndex: 'purchaseApprovalTime',
            // },
            // {
            //     title: '生产计划主管审批时长(小时)',
            //     width: 160,
            //     dataIndex: 'productionApprovalTime',
            // },
        ]
    }

    return columnsList[tabs]
}

export { pagination, getColumns, priceApplyReportsTabs, getProperties }
