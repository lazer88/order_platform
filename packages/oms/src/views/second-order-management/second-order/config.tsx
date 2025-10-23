import { ColumnsType, Popover, Typography } from "@shared/deps/antd"
import modules from './index.module.scss'
import dayjs from "@shared/deps/dayjs"
import { FormInstance, Schema } from "@/components/form-render"
import { RefObject } from "@shared/deps/react"
import DictHandler, { ObjectMapStructure } from "@/utils/dict.handler"
const dict = await DictHandler(
    `order_completion_status,`,
    {
        structure: ObjectMapStructure
    }
)
export interface OrderDataType {
    commoditySpecifications?: string
    productionScheduleDate?: number
    expectedFinishTime?: number
    completionStatus?: number
    id: number
}
export const maintenanceColumns = ({ handleMaintenance }: { handleMaintenance: (e: OrderDataType) => void }) => {
    const columns: ColumnsType<OrderDataType> = [
        {
            title: '序号',
            dataIndex: 'id',
            width: 70,
            render: (text: string, record: OrderDataType, index: number) => <>{index + 1}</>
        },
        {
            title: '操作',
            dataIndex: 'operate',
            width: 120,
            render: (_, record) => {
                return <Typography.Link onClick={e => handleMaintenance(record)}>维护排产信息</Typography.Link>
            }
        },
        {
            title: '商品型号',
            dataIndex: 'commodityModel',
            width: 120,
            render: (value) => value || '--'
        },
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            width: 120,
            render: (value) => value || '--'
        },
        {
            title: '规格',
            dataIndex: "displayName",
            width: 120,
            render: (value, record) => {
                let txt = record?.commoditySpecifications &&
                    JSON.parse(record.commoditySpecifications)
                        ?.map((v: { name: string; value: string }) => {
                            return v.name + '：' + v.value
                        })
                        ?.join('；')
                return <>
                    {value ? (
                        <Popover
                            content={
                                <div className={modules.displayName}>
                                    <div>{value}</div>
                                    <span>{txt}</span>
                                </div>
                            }
                            placement="topLeft"
                        >
                            <div
                                style={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis', //溢出用省略号显示
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                {value}
                            </div>
                        </Popover>
                    ) : (
                        '--'
                    )}</>
            }
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            width: 120
        },
        {
            title: '机外余压值',
            dataIndex: 'externalResidualPressure',
            width: 120
        },
        {
            title: '排产时间',
            dataIndex: 'productionScheduleDate',
            width: 120,
            render: value => {

                return value ? dayjs(value).format('YYYY-MM-DD') : '--'
            }
        },
        {
            title: '预计完工时间',
            dataIndex: 'expectedFinishTime',
            width: 120,
            render: value => value ? dayjs(value).format('YYYY-MM-DD') : '--'
        },
        {
            title: '完工状态',
            dataIndex: 'completionStatus',
            width: 120,
            render: value => value ? dict?.order_completion_status?.[value] : '--'
        },
        {
            title: '下单数量',
            dataIndex: 'commodityTotalQty',
            width: 120
        },
        {
            title: '供活期(天)',
            dataIndex: 'deliveryPeriod',
            width: 120
        },
        {
            title: '特殊咨询单号',
            dataIndex: 'specialInquiryNumber',
            width: 120,
            render: (value) => value || '--'
        },
        {
            title: '备注',
            dataIndex: 'notes',
            width: 120,
            render: (value) => value || '--'
        }
    ]
    return columns
}
export const getSchema = (formRef: RefObject<FormInstance>) => {
    const schema: Schema = {
        type: 'object',
        column: 1,
        labelWidth: 130,
        displayType: 'row',
        properties: {
            productionScheduleDate: {
                type: 'string',
                title: '排产时间',
                widget: 'datePicker',
                rules: [{ required: true, message: '请选择排产时间' }],
            },
            expectedFinishTime: {
                type: 'string',
                title: '预计完工时间',
                widget: 'datePicker',
                rules: [{ required: true, message: '请选择预计完工时间' },
                {
                    validator: (rule, value) => {
                        let scheduleDate = formRef?.current?.getValueByPath('productionScheduleDate')
                        console.log(dayjs(value).valueOf(), dayjs(scheduleDate).valueOf());
                        if (scheduleDate && value && dayjs(value).valueOf() < dayjs(scheduleDate).valueOf()) {
                            throw new Error('预计完工时间不能早于排产时间')
                        }
                        return true
                    }
                }
                ],
            },
            completionStatus: {
                type: 'string',
                title: '完工状态',
                widget: 'select',
                placeholder: '请选择',
                props: {
                    allowClear: true,
                    options: dict?.map?.order_completion_status ?? []
                }
            }
        }
    }
    return schema
}