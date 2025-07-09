import { Schema, SchemaBase } from "@/components/form-render"
import { CN_BOOLEAN, CN_DEFAULT, REG_EXP } from "@/const"
import { ColumnsType } from '@shared/deps/antd'
import { Columns } from "./interface"
import { DatePicker, Form, Input, InputNumber, Select, Space, Typography } from '@shared/deps/antd'
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from '@shared/deps/dayjs'
import { ObjectMapStructure } from '@/utils/dict.handler'
import { DictHandler } from "@/utils"
import { productionScheduleStatusColor } from "../config"
const dict = await DictHandler(
    `commodity_machine_type,order_production_task_production_schedule_status,order_production_task_detail_issuance_status,
    order_production_task_detail_production_type,order_production_task_production_schedule_type,commodity_production_info_prod_base_value`,
    {
        structure: ObjectMapStructure
    }
)
const pagination = { page: 1, size: 10 }

const getSchema = (departmentOptions: any) => {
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
            customerNameAllLike: {
                type: 'string',
                title: '客户名称',
                placeholder: '请输入客户名称',
                rules: CN_BOOLEAN,
                props: {
                    allowClear: true,
                    maxLength: 30
                }
            },
            buyOrgIdList: {
                type: 'array',
                widget: 'select',
                title: '下单单位',
                placeholder: '请选择下单单位',
                props: {
                    optionFilterProp: 'label',
                    mode: 'multiple',
                    options: departmentOptions ?? []
                }
            },
            searchBtn: {
                type: 'html',
                widget: 'searchBtnPage',
                span: 18,
                fieldCol: 24
            }
        }

    }
    return properties
}

const getColumns = (handleMap: Record<string, Record<string, any>>, selectedRowKeys: React.Key[]) => {
    const columns: ColumnsType<Columns> = [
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
            width: 240,
            render: (text: string, record) => (
                <Space size="small">
                    {record.statusActionList?.map((i: string) => {
                        return (
                            <AuthWrapper permissionId={handleMap[i]?.permissionId}>
                                <Typography.Link onClick={() => handleMap[i]?.fn(record)}>{i}</Typography.Link>
                            </AuthWrapper>
                        )
                    })}
                </Space>
            )
        },
        {
            title: '订单编号',
            width: 120,
            dataIndex: 'orderCode'
        },
        {
            title: '商品型号',
            width: 130,
            dataIndex: 'commodityModel'
        },
        {
            title: '商品编码',
            width: 125,
            dataIndex: 'commodityCode'
        },
        {
            title: '订单数量',
            width: 120,
            dataIndex: 'commodityTotalQty'
        },
        {
            title: '库存数量',
            width: 120,
            dataIndex: 'stockTotalQty',
            render: (text, record) => {
                return <AuthWrapper permissionId={handleMap['查看']?.permissionId} >
                    <span style={{ color: '#503FA6', cursor: 'pointer' }} onClick={() => handleMap['查看库存']?.fn(record)}>{text?.toLocaleString()}</span>
                </AuthWrapper >
            }
        },
        {
            title: '未发订单',
            width: 120,
            dataIndex: 'notShippedOrderQty'
        },
        {
            title: '已排未完',
            width: 120,
            dataIndex: 'scheduledRemainingQty',
            render: (text) => text ? text : '--'
        },
        {
            title: '待处理库存',
            width: 120,
            dataIndex: 'waitProcessQty',
            render: (text) => text ? text : '--'
        },
        {
            title: '缺货',
            width: 120,
            dataIndex: 'outOfStock',
            render: (text, records) => {
                // let { stockTotalQty, scheduledRemainingQty, notShippedOrderQty, commodityTotalQty } = records
                // let outOfStock = stockTotalQty + scheduledRemainingQty - notShippedOrderQty - commodityTotalQty
                // return outOfStock >= 0 ? 0 : outOfStock
                return '--'
            }
        },
        {
            title: '接单日期',
            dataIndex: 'orderAcceptedDate',
            width: 150,
            sorter: (a, b) => a.orderAcceptedDate! - b.orderAcceptedDate!,
            render: text => {
                return text ? dayjs(text).format('YYYY-MM-DD') : '--'
            }
        },
        {
            title: '发货日期',
            dataIndex: 'deliveryDate',
            width: 150,
            sorter: (a, b) => a.deliveryDate! - b.deliveryDate!,
            render: text => {
                return text ? dayjs(text).format('YYYY-MM-DD') : '--'
            }
        },
        {
            title: '项目名称',
            dataIndex: 'projectName',
            width: 120,
            ellipsis: {
                showTitle: true
            },
            render: text => text ?? '--'
        },
        {
            title: '客户名称',
            dataIndex: 'customerName',
            width: 120,
            ellipsis: {
                showTitle: true
            }
        },
        {
            title: '生产用编码',
            dataIndex: 'productionCode',
            width: 120,
            render: text => text ?? '--'

        },
        {
            title: '排产状态',
            width: 120,
            dataIndex: 'productionScheduleStatus',
            render: text => text ? <span style={{ color: productionScheduleStatusColor[text], fontWeight: 'bold' }}>{dict?.order_production_task_production_schedule_status?.[text] ?? '--'}</span> : '--'
        },
        {
            title: '单机/整机',
            width: 140,
            dataIndex: 'machineType',
            render: text => text ? dict?.commodity_machine_type?.[text] : '--'
        },
        {
            title: <div>
                <span style={{ color: '#FF5F67' }}> * </span>
                生产批次
            </div>,
            width: 150,
            dataIndex: 'productionBatch',
            render: (value, record, index) => {
                return <Form.Item name={[record.id, 'productionBatch']} rules={[
                    { required: selectedRowKeys.includes(record.id), message: '请输入生产批次' },
                    {
                        validator: async (_: any, value: string) => {
                            if (REG_EXP[3].test(value)) {
                                throw new Error('只能输入英文大小写字母及数字（整数）')
                            }
                        }
                    }]}>
                    <Input disabled={!selectedRowKeys.includes(record.id)} placeholder="请输入" max={20}></Input>
                </Form.Item>
            }
        },
        {
            title: <>
                <span style={{ color: '#FF5F67' }}> * </span>
                生产数量
            </>,
            width: 150,
            dataIndex: 'productionNum',
            render: (value, record, index) => {
                return <Form.Item name={[record.id, 'productionNum']}
                    rules={[
                        { required: selectedRowKeys.includes(record.id), message: '请输入生产批次' },

                    ]}
                    initialValue={record?.commodityTotalQty}
                >
                    <InputNumber disabled={!selectedRowKeys.includes(record.id)} style={{ width: '100%' }} min={1} placeholder="请输入" max={9999999999}></InputNumber>
                </Form.Item>
            }
        },
        {
            title: '生产类型',
            width: 150,
            dataIndex: 'productionType',
            render: (value, record, index) => {
                return <Form.Item name={[record.id, 'productionType']} initialValue={1}>
                    <Select disabled={!selectedRowKeys.includes(record.id)} options={[{ label: '生产', value: 1 }, { label: '库存返包', value: 2 }]} placeholder='请选择'></Select>
                </Form.Item>
            }
        },
        {
            title: '订单等级',
            width: 150,
            dataIndex: 'orderLevel',
            render: (value, record, index) => {
                return <Form.Item name={[record.id, 'orderLevel']} initialValue={2}>
                    <Select disabled={!selectedRowKeys.includes(record.id)} options={[{ label: 'A', value: 1 }, { label: 'B', value: 2 }]} placeholder='请选择'></Select>
                </Form.Item>
            }
        },
        {
            title: '交货日期',
            width: 150,
            dataIndex: 'deliveryTime',
            render: (value, record, index) => {
                return <Form.Item name={[record.id, 'deliveryTime']}  >
                    <DatePicker disabled={!selectedRowKeys.includes(record.id)} />
                </Form.Item>
            }
        },
        {
            title: '生产基地',
            width: 150,
            dataIndex: 'productionBase',
            render: (value, record, index) => {
                return <Form.Item name={[record.id, 'productionBase']} >
                    <Select disabled={!selectedRowKeys.includes(record.id)} options={dict?.map?.commodity_production_info_prod_base_value ?? []} placeholder='请选择'></Select>
                </Form.Item>
            }
        },
        {
            title: '备注',
            width: 150,
            dataIndex: 'notes',
            render: (value, record, index) => {
                return <Form.Item name={[record.id, 'notes']} rules={[...CN_DEFAULT]}>
                    <Input disabled={!selectedRowKeys.includes(record.id)} placeholder="请输入" maxLength={30}></Input>
                </Form.Item>
            }
        },
    ]
    console.log(columns.length);

    return columns
}
export { getSchema, pagination, getColumns }