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
    `oppty_participation_mode,oppty_project_type`,
    false,
    ObjectMapStructure
)
const pagination = { page: 1, size: 10 }

const priceApplyReportsTabs: Record<string, string>[] = [
    { key: 'common-machine', label: '普通机组报表', },
    { key: 'water-machine', label: '水机报表' },
    { key: 'futures-consult', label: '货期咨询单审批报表', }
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
            hidden: tabs !== 'common-machine',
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
            hidden: tabs !== 'water-machine',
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
        unusedQty: {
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
                dataIndex: 'consultCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询地区',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询时间',
                width: 190,
                dataIndex: 'consultTime',
                render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
            },
            {
                title: '单据状态',
                width: 220,
                dataIndex: 'status',
            },
            {
                title: '项目名称',
                width: 180,
                dataIndex: 'projectName',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '项目编号',
                width: 130,
                dataIndex: 'projectCode',
                render: (text: string) => text ? text : '--'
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
                    return text ? dict.oppty_project_type[text] : '--'
                }
            },
            {
                title: '咨询系列',
                width: 120,
                dataIndex: 'approvedAmount',
            },
            {
                title: '咨询机型',
                width: 100,
                dataIndex: 'model',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询数量',
                width: 120,
                dataIndex: 'consultNumber',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '非标点',
                width: 100,
                dataIndex: 'nonstandardPoint',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '非标点说明',
                width: 120,
                dataIndex: 'nonstandardPointDesc',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询机型市场',
                width: 100,
                dataIndex: 'marketConditions',
                render: (text: string) => (text) ? text : '--'
            },
            {
                title: '机组使用情况',
                width: 120,
                dataIndex: 'machineState',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '机组使用场合',
                width: 120,
                dataIndex: 'machineScene',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '可能存在的腐蚀物质',
                width: 140,
                dataIndex: 'corrosiveSubstancesName',
                render: (text: number) => text ? text : '--'
            },
            {
                title: '厂内是否可以接单',
                width: 140,
                dataIndex: 'satisfyReceiveCondition',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品类型',
                width: 140,
                dataIndex: 'productType',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品系列',
                width: 150,
                dataIndex: 'series',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '申请型号',
                width: 100,
                dataIndex: 'applicationModel',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '参考型号',
                width: 140,
                dataIndex: 'referenceModel',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '参考型号物料编码',
                width: 140,
                dataIndex: 'referenceModelMaterialCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '说明',
                width: 150,
                dataIndex: 'describe',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '交货周期',
                width: 120,
                dataIndex: 'deliveryCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '长线物料开发周期(天)',
                width: 150,
                dataIndex: 'longTermDevCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '图文明细开发周期(天)',
                width: 150,
                dataIndex: 'graphicAndTextDevCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '长线采购周期(天)',
                width: 150,
                dataIndex: 'longTermProcurementCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '整机生产周期(天)',
                width: 150,
                dataIndex: 'wholeMachineProductionCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '联系人',
                width: 120,
                dataIndex: 'contact',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '执行单位',
                dataIndex: 'executiveSubject',
                width: 180,
                render: (text: string) => text ? text : '--'
            },
            {
                title: '接单时间',
                width: 120,
                dataIndex: 'acceptTime',
                render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
            },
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
                dataIndex: 'consultCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询地区',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询时间',
                width: 190,
                dataIndex: 'consultTime',
                render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
            },
            {
                title: '单据状态',
                width: 220,
                dataIndex: 'status',
            },
            {
                title: '项目名称',
                width: 180,
                dataIndex: 'projectName',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '项目编号',
                width: 130,
                dataIndex: 'projectCode',
                render: (text: string) => text ? text : '--'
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
                    return text ? dict.oppty_project_type[text] : '--'
                }
            },
            {
                title: '咨询系列',
                width: 120,
                dataIndex: 'approvedAmount',
            },
            {
                title: '咨询机型',
                width: 100,
                dataIndex: 'model',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询机型市场',
                width: 120,
                dataIndex: 'marketConditions',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询数量',
                width: 100,
                dataIndex: 'consultNumber',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '定频或者变频',
                width: 120,
                dataIndex: 'frequencyType',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '制冷工况',
                width: 100,
                dataIndex: 'refrigeration',
                render: (text: string) => (text) ? text : '--'
            },
            {
                title: '制热工况',
                width: 120,
                dataIndex: 'heating',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '环境工况',
                width: 120,
                dataIndex: 'environmentCondition',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '环境温度',
                width: 140,
                dataIndex: 'environmentTemperature',
                render: (text: number) => text ? text : '--'
            },
            {
                title: '是否有强满足项',
                width: 140,
                dataIndex: 'satisfy',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '非标点',
                width: 140,
                dataIndex: 'nonstandardPoint',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '非标点说明',
                width: 120,
                dataIndex: 'nonstandardPointDesc',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '厂内是否可以接单',
                width: 140,
                dataIndex: 'satisfyReceiveCondition',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品类型',
                width: 140,
                dataIndex: 'productType',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品系列',
                width: 150,
                dataIndex: 'series',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '申请型号',
                width: 100,
                dataIndex: 'applicationModel',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '参考型号',
                width: 140,
                dataIndex: 'referenceModel',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '参考型号物料编码',
                width: 140,
                dataIndex: 'referenceModelMaterialCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '交货周期',
                width: 120,
                dataIndex: 'deliveryCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '压缩机是否非标',
                width: 150,
                dataIndex: 'isCompressorNonstandard',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '压缩机非标描述',
                width: 150,
                dataIndex: 'compressorNonstandardDesc',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '变频器是否非标',
                width: 150,
                dataIndex: 'isInverterNonstandard',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '变频器非标描述',
                width: 150,
                dataIndex: 'inverterNonstandardDesc',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '壳管是否非标',
                width: 150,
                dataIndex: 'isShellNonstandard',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '壳管非标描述',
                width: 150,
                dataIndex: 'shellNonstandardDesc',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '长线物料开发周期(天)',
                width: 150,
                dataIndex: 'shellNonstandardDesc',
            },
            {
                title: '图文明细开发周期(天)',
                width: 150,
                dataIndex: 'graphicAndTextDevCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '压缩机采购周期(天)',
                width: 150,
                dataIndex: 'compressorProcurementCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '壳管采购周期(天)',
                width: 150,
                dataIndex: 'shellProcurementCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '变频器采购周期(天)',
                width: 150,
                dataIndex: 'inverterProcurementCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '压缩机是否有库存',
                width: 150,
                dataIndex: 'isCompressorStock',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '压缩机的生产天数(天)',
                width: 150,
                dataIndex: 'compressorProductionDays',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '整机生产周期(天)',
                width: 150,
                dataIndex: 'wholeMachineProductionCycle',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '联系人',
                dataIndex: 'contact',
                width: 180,
                render: (text: string) => text ? text : '--'
            },
            {
                title: '执行单位',
                dataIndex: 'executiveSubject',
                width: 180,
                render: (text: string) => text ? text : '--'
            },
            {
                title: '接单时间',
                width: 120,
                dataIndex: 'acceptTime',
                render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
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
                dataIndex: 'consultCode',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询ID',
                width: 100,
                dataIndex: 'consultID',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询区域',
                width: 100,
                dataIndex: 'area',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询时间',
                width: 190,
                dataIndex: 'consultTime',
                render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
            },
            {
                title: '单据状态',
                width: 120,
                dataIndex: 'status',
            },
            {
                title: '项目名称',
                width: 120,
                dataIndex: 'projectName',
            },
            {
                title: '项目编号',
                width: 120,
                dataIndex: 'projectCode',
            },
            {
                title: '咨询系列',
                width: 120,
                dataIndex: 'approvedAmount',
            },
            {
                title: '咨询机型',
                width: 100,
                dataIndex: 'model',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '咨询数量',
                width: 120,
                dataIndex: 'consultNumber',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品类型',
                width: 140,
                dataIndex: 'productType',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品系列',
                width: 150,
                dataIndex: 'series',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '产品型号',
                width: 100,
                dataIndex: 'productModel',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '厂内是否可以接单',
                width: 140,
                dataIndex: 'satisfyReceiveCondition',
                render: (text: string) => text ? text : '--'
            },
            {
                title: '联系人',
                dataIndex: 'contact',
                width: 180,
                render: (text: string) => text ? text : '--'
            },
            {
                title: '执行单位',
                dataIndex: 'executiveSubject',
                width: 180,
                render: (text: string) => text ? text : '--'
            },
            {
                title: '接单时间',
                width: 120,
                dataIndex: 'acceptTime',
                render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '--'
            },
            {
                title: '咨询单审批时长(小时)',
                width: 160,
                dataIndex: 'consultApprovalTime',
            },
            {
                title: '技术部审批时长(小时)',
                width: 160,
                dataIndex: 'technologyApprovalTime',
            },
            {
                title: '商经部审批时长(小时)',
                width: 160,
                dataIndex: 'businessApprovalTime',
            },
            {
                title: '采购项目管理员审批时长(小时)',
                width: 160,
                dataIndex: 'purchaseApprovalTime',
            },
            {
                title: '生产计划主管审批时长(小时)',
                width: 160,
                dataIndex: 'productionApprovalTime',
            },
        ]
    }

    return columnsList[tabs]
}


export { pagination, getColumns, priceApplyReportsTabs, getProperties }