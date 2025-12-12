import { Schema } from "@/components/form-render"
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from "./interface"
import { Popconfirm, Space, Typography } from '@shared/deps/antd'
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
import dayjs from '@shared/deps/dayjs'

const dict = await DictHandler(
    'order_type,order_cancel_apply_status,order_info_cancel_refund_status',
    {
        structure: ObjectMapStructure
    }
)
const CANCEL_ORDER_PERMISSION = {
    DETAIL: '/order-center/cancel-order/detail',
    APPLY: '/order-center/cancel-order/apply',
    EDIT: '/order-center/cancel-order/edit',
    APPROVE: '/order-center/cancel-order/approve',
    DELETE: '/order-center/cancel-order/delete',
}
const statusColor: Record<number, string> = {
    123: '#F3B617', //待审批
    22: '#503FA6',//审批中
    23: '#F03C3C', // 已驳回
    163: '#503FA6',//取消处理中
    84: '#45AF2E', // 已取消
    204: '#F03C3C', // 取消失败
}
const refundStatusColor: Record<number, string> = {
    138: '#F3B617', //待处理
    150: '#503FA6', //待退款
    151: '#45AF2E', // 退款成功
    162: '#503FA6', //待解冻
    219: '#B0AEB9', // 无需退款
}
const schema: Schema = {
    type: 'object',
    displayType: 'row',
    column: 4,
    labelCol: 8,
    fieldCol: 16,
    colon: false,
    properties: {
        statusList: {
            type: 'array',
            title: '申请单状态',
            widget: 'select',
            placeholder: '请选择',
            props: {
                allowClear: true,

                mode: 'multiple',
                options: dict?.map?.order_cancel_apply_status
            }
        },
        orderInfoCodeLike: {
            type: 'string',
            title: '订单号',
            placeholder: '请选择',
            max: 25,
        },
        applyCodeLike: {
            type: 'string',
            title: '申请单号',
            placeholder: '请选择',
            max: 20,
        },
        createdName: {
            type: 'string',
            title: '创建人',
            placeholder: '请输入',
            max: 12,
        },
        createdTime: {
            type: 'array',
            title: '创建时间',
            widget: 'dateRangePlus',
            props: {
                allowClear: true,
                cycle: 12,
                cycleUnit: 'month'
            }
        },
        searchBtn: {
            type: 'html',
            widget: 'searchBtn',
            span: 18,
            fieldCol: 24
        }
    }
}

const getColumns = ({
    handleMap,
    navigate
}: {
    handleMap: Record<string, { key: string, permissionId: boolean, fn: (e: Columns) => void, color?: string }>,
    navigate: any
}) => {
    const columns: ColumnsType<Columns> = [
        {
            width: 70,
            fixed: 'left',
            title: '序号',
            dataIndex: 'index',
            render: (value, record, index) => {
                return index + 1
            }
        },
        {
            title: '操作',
            dataIndex: 'operations',
            width: 150,
            fixed: 'left',
            render: (value, record, index) => <Space>
                {
                    record?.statusActionList?.map((val, index) => {
                        return handleMap[val]?.permissionId ? (val === '删除' ? <Popconfirm title="你确定要删除这行内容吗?" onConfirm={() => handleMap[val]?.fn(record)}>
                            <Typography.Link type="danger" >删除</Typography.Link>
                        </Popconfirm> :
                            <Typography.Link
                                onClick={e => handleMap[val]?.fn(record)}
                                style={{ color: handleMap[val]?.color }}
                                key={index}
                            >
                                {val}
                            </Typography.Link>) : <></>
                    })
                }
            </Space>,
        },
        {
            title: '申请单号',
            dataIndex: 'applyCode',
            width: 130,
            render: (value, record) => {
                return <span
                    style={{ cursor: 'pointer' }}
                    onClick={e => navigate('/order-center/cancel-order/detail', {
                        state: { id: record.id, processInstanceId: record?.processInstanceId }
                    })}
                >{value}</span>
            }
        },
        {
            title: '订单号',
            dataIndex: 'orderInfoCode',
            width: 130,
            render: (value, record) => {
                return <span
                    style={{ cursor: 'pointer' }}
                    onClick={e => navigate('/order-center/order/detail', {
                        state: { id: record.orderInfoId }
                    })}
                >{value}</span>
            }
        },
        {
            title: '申请单状态',
            dataIndex: 'status',
            align: 'center',
            width: 120,
            render: (value, record) => value ?
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <span style={{ color: statusColor?.[value], fontWeight: '600' }}>{dict?.order_cancel_apply_status?.[value]}</span>
                    {record?.taskName ? <span style={{ color: '#666', fontSize: '12px' }}>({record?.taskName})</span> : ''}
                </div> : '--'
        },
        {
            title: '财务状态',
            dataIndex: 'refundStatus',
            align: 'center',
            width: 120,
            render: (value, record) => {
                return value ? <span style={{ color: refundStatusColor?.[value], fontWeight: '600' }}>{dict?.order_info_cancel_refund_status?.[value]}</span> : '--'
            }
        },
        {
            title: '客户名称',
            dataIndex: 'customerName',
            width: 150
        },
        {
            title: '创建人',
            dataIndex: 'createdByName',
            width: 150
        },
        {
            title: '创建时间',
            dataIndex: 'createdTime',
            width: 210,
            sorter: (a, b) => a.createdTime! - b.createdTime!,
            render: value => value ? dayjs(value).format('YYYY-MM-DD HH:mm:ss') : '--'
        }
    ]
    return columns
}
export { schema, getColumns, CANCEL_ORDER_PERMISSION }