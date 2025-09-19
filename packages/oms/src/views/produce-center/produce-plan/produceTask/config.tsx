import { Schema, SchemaBase } from "@/components/form-render"
import { CN_BOOLEAN, CN_DEFAULT, REG_EXP } from "@/const"
import { ColumnsType } from '@shared/deps/antd'
import { ProduceTaskColumns } from "./interface"
import { DatePicker, Form, Input, InputNumber, Select, Space, Typography } from '@shared/deps/antd'
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from '@shared/deps/dayjs'
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
const dict = await DictHandler(
    'order_type,order_production_task_detail_production_type,order_production_task_detail_order_level,order_production_task_detail_issuance_status,order_production_task_development_status',
    {
        structure: ObjectMapStructure
    }
)
const pagination = { page: 1, size: 10 }

const getSchema = () => {
    const properties: Schema = {
        type: 'object',
        colon: false,
        labelCol: 7,
        fieldCol: 17,
        column: 4,
        displayType: 'row',
        properties: {
            commodityModelAllLike: {
                type: 'string',
                title: '商品型号',
                placeholder: '请输商品型号',
                rules: [...CN_BOOLEAN],
                props: {
                    allowClear: true,
                    maxLength: 100
                }
            },
            commodityCodeAllLike: {
                type: 'string',
                title: '商品编码',
                placeholder: '请输商品编码',
                max: 100,
                props: {
                    allowClear: true
                }
            },
            orderCodeAllLike: {
                type: 'string',
                title: '订单编号',
                placeholder: '请输入订单编号',
                max: 15
            },
            productionBatchAllLike: {
                type: 'string',
                title: '生产批次',
                placeholder: '请输入',
                props: {
                    allowClear: true,
                    maxLength: 30
                }
            },
            searchBtn: {
                type: 'html',
                widget: 'searchBtnPage',
                span: 24,
                fieldCol: 24
            }
        }

    }
    return properties
}

const developmentStatusColor: Record<number, string> = {
    139: '#503FA6',
    17: '#45AF2E',
    44: '#503FA6',
    198: '#B0AEB9',
}

const issuanceStatusColor: Record<number, string> = {
    200: '#503FA6',
    201: '#45AF2E',
    23: '#F03C3C',
    202: '#F3B617',
    203: '#F1761C',
}

const getColumns = (handleMap: Record<string, Record<string, any>>, selectedRowKeys: React.Key[]) => {
    const columns: ColumnsType<ProduceTaskColumns> = [
        {
            width: 70,
            title: '序号',
            fixed: true,
            dataIndex: 'index',
            render: (value, record, index) => {
                return index + 1
            }
        },
        {
            title: '操作',
            fixed: true,
            width: 260,
            render: (text: string, record) => (
                <Space size="small">
                    {record.actionList?.map((i: string) => {
                        return (
                            <AuthWrapper key={i} permissionId={handleMap[i]?.permissionId}>
                                <Typography.Link type={i == '驳回' ? 'danger' : undefined} onClick={() => handleMap[i]?.fn(record)}>{i}</Typography.Link>
                            </AuthWrapper>
                        )
                    })}
                </Space>
            )
        },
        {
            title: '商品型号',
            width: 120,
            dataIndex: 'commodityModel'
        },
        {
            title: '商品编码',
            width: 120,
            dataIndex: 'commodityCode'
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            width: 120,
            render: value => value ? value : '--'
        },
        {
            title: '生产数量',
            width: 120,
            dataIndex: 'productionNum'
        },
        {
            title: '生产批次',
            width: 120,
            dataIndex: 'productionBatch',
            render: value => value ? value : '--'

        },
        {
            title: '订单等级',
            width: 120,
            dataIndex: 'orderLevel',
            render: (value) => value ? dict?.order_production_task_detail_order_level?.[value] : '--'

        },
        {
            title: '交货日期',
            width: 160,
            dataIndex: 'deliveryTime',
            render: text => {
                return text ? dayjs(text).format('YYYY-MM-DD') : '--'
            }
        },
        {
            title: '订单类型',
            width: 120,
            dataIndex: 'orderType',
            render: (value) => value ? dict?.order_type?.[value] : '--'
        },
        {
            title: '生产类型',
            width: 120,
            dataIndex: 'productionType',
            render: (value) => value ? dict?.order_production_task_detail_production_type?.[value] : '--'
        },
        {
            title: '开发状态',
            width: 120,
            dataIndex: 'developmentStatus',
            render: (value) => <span style={{ fontSize: '14px', fontWeight: 'bold', color: developmentStatusColor[value] }}>{value ? dict?.order_production_task_development_status?.[value] : '--'}</span>
        },
        {
            title: '下达状态',
            width: 120,
            dataIndex: 'issuanceStatus',
            render: (value) => <span style={{ fontSize: '14px', fontWeight: 'bold', color: issuanceStatusColor[value] }}>{value ? dict?.order_production_task_detail_issuance_status?.[value] : '--'}</span>
        },
        {
            title: '订单编号',
            width: 120,
            dataIndex: 'orderCode'
        },
        {
            title: '接单日期',
            dataIndex: 'orderTime',
            width: 160,
            sorter: (a, b) => a.orderTime! - b.orderTime!,
            render: text => {
                return text ? dayjs(text).format('YYYY-MM-DD') : '--'
            }
        },
        {
            title: '下达任务日期',
            dataIndex: 'taskIssuanceTime',
            width: 160,
            sorter: (a, b) => a.taskIssuanceTime! - b.taskIssuanceTime!,
            render: text => {
                return text ? dayjs(text).format('YYYY-MM-DD') : '--'
            }
        }
    ]
    console.log(columns.length);

    return columns
}
export { getSchema, pagination, getColumns, issuanceStatusColor }