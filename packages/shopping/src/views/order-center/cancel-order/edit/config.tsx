import { Schema } from "@/components/form-render"
import { ColumnsType } from '@shared/deps/antd'
import { TProduct } from "../detail/interface"
import { Form, InputNumber, Popconfirm, Typography } from '@shared/deps/antd'
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
import dayjs from '@shared/deps/dayjs'

const dict = await DictHandler(
    'order_type,order_line_status,order_production_task_detail_assign_base',
    {
        structure: ObjectMapStructure
    }
)
const getSchema = () => {
    const schema: Schema = {
        type: 'object',
        column: 3,
        labelWidth: 130,
        displayType: 'row',
        colon: false,
        properties: {
            title: {
                widget: 'titleBar',
                span: 24,
                props: {
                    label: '基本信息'
                }
            },
            creator: {
                readOnly: true,
                type: 'string',
                title: '创建人',
                span: 24
            },
            reason: {
                type: 'string',
                title: '原因说明',
                required: true,
                placeholder: '请输入',
                max: 500,
                rules: [{
                    message: '请输入原因说明'
                }],
                widget: 'textArea'
            },
            file: {
                type: 'object',
                title: '附件',
                required: true,
                widget: 'inlineUpload',
                extra: '可上传相关纸质申请或者其他文件，文件格式为.pdf .doc .docx .jpg .jpeg .png',
                props: {
                    accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png',
                    singleMaxSize: 50,
                    allMaxSize: 50,
                    maxNum: 1
                }
            },
            title2: {
                widget: 'titleBar',
                span: 24,
                props: {
                    label: '商品明细'
                }
            },
            commodityList: {
                widget: 'commodityList',
                span: 24,
                type: 'array',
                props: {
                }
            }
        }
    }
    return schema
}
const goodsColumn = (removeCommodity: (e: TProduct, index: number) => void) => {
    const column: ColumnsType<TProduct> = [
        {
            width: 70,
            title: '序号',
            dataIndex: 'key',
            render: (text: string, record, index: number) => <>{index + 1}</>
        },
        {
            title: '操作',
            width: 150,
            render: (text, record, index) => <Popconfirm title="请确认是否删除?" onConfirm={() => removeCommodity(record, index)}>
                <Typography.Link type="danger" >移除</Typography.Link>
            </Popconfirm>
        },
        {
            width: 150,
            title: '订单号',
            dataIndex: 'orderInfoCode'
        },
        {
            width: 150,
            title: '订单明细行号',
            dataIndex: 'orderInfoLineCode'
        },
        // {
        //     width: 150,
        //     title: '明细行状态',
        //     dataIndex: 'status',
        //     render: val => {
        //         return val ? dict?.order_line_status?.[val] : '--'
        //     }
        // },
        {
            width: 200,
            title: '型号',
            dataIndex: 'commodityModel'
        },
        {
            width: 150,
            title: '商品编码',
            dataIndex: 'commodityCode'
        },
        {
            width: 150,
            title: '商品数量',
            dataIndex: 'commodityTotalQty'
        },
        {
            width: 150,
            title: '批次号',
            dataIndex: 'batchNum',
            render: value => value ?? '--'
        },
        {
            width: 150,
            title: '产地',
            dataIndex: 'productionBase',
            render: value => value ? dict?.order_production_task_detail_assign_base?.[value] : '--'
        },
        {
            width: 150,
            title: '排产时间',
            dataIndex: 'productionScheduleDate',
            render: value => value ? dayjs(value).format('YYYY-MM-DD') : '--'
        },
        {
            width: 150,
            title: '完工数量',
            dataIndex: 'completionQty'
        },
        {
            width: 150,
            title: '完工时间',
            dataIndex: 'completionDate',
            render: value => value ? dayjs(value).format('YYYY-MM-DD') : '--'
        },
        {
            width: 150,
            title: '已申请发货数量',
            dataIndex: 'requestedShipmentQty'
        },
        {
            width: 150,
            title: '已排车数量',
            dataIndex: 'arrangeNum'
        },
        {
            width: 150,
            title: '已发货数量',
            dataIndex: 'shippedQtySum'
        },
        {
            width: 150,
            title: '已取消数量',
            dataIndex: 'canceledQty'
        },
        {
            width: 150,
            title: '可取消数量',
            dataIndex: 'canCanceledQty'
        },

        {
            width: 150,
            title: '本次申请数量',
            dataIndex: 'cancelQty',
            fixed: 'right',
            render: (value, record, index) => {
                return <Form.Item
                    name={['commodityList', index, 'cancelQty']}
                    rules={[
                        {
                            required: true,
                            message: '请输入本次申请数量'
                        }
                    ]}
                    initialValue={value}
                >
                    <InputNumber min={1} max={99999} placeholder="请输入"></InputNumber>
                </Form.Item>
            }
        },
    ]
    return column
}
const failureColumns: ColumnsType<any> = [
    {
        title: '明细行行号',
        dataIndex: 'orderInfoLineCode',
        width: 150,
        render: value => value ?? '--'
    },
    {
        title: '商品编码',
        dataIndex: 'commodityCode',
        width: 150,
        render: value => value ?? '--'
    },
    {
        title: '错误原因',
        dataIndex: 'errorMessage',
        render: value => value ?? '--'
    },
]
export { getSchema, goodsColumn, failureColumns }