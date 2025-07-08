import { Schema, SchemaBase } from "@/components/form-render"
import { CN_BOOLEAN, CN_DEFAULT, REG_EXP } from "@/const"
import { ColumnsType } from "@shared/deps/antd"
import { ProduceTaskColumns } from "./interface"
import { DatePicker, Form, Input, InputNumber, Select, Space, Typography } from "@shared/deps/antd"
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from '@shared/deps/dayjs'
import { DictHandler } from "@/utils"
import { ObjectMapStructure } from "@/utils/dict.handler"
const dict = await DictHandler(
    'order_type,commodity_machine_type',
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
            orderCodeAllLike: {
                type: 'string',
                title: '订单编号',
                placeholder: '请输入订单编号',
                max: 15
            },
            specialInquiryNumberAllLike: {
                type: 'string',
                title: '咨询单号',
                placeholder: '请输入',
                props: {
                    allowClear: true,
                    maxLength: 30
                }
            },
            searchBtn: {
                type: 'html',
                widget: 'searchBtnPage',
                span: 6,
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
            dataIndex: 'index',
            render: (value, record, index) => {
                return index + 1
            }
        },
        {
            title: '操作',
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
            title: '订单编码',
            width: 120,
            dataIndex: 'orderCode'
        },
        {
            title: '商品型号',
            width: 120,
            dataIndex: 'commodityModel'
        },
        {
            title: '咨询单号',
            dataIndex: 'specialInquiryNumber',
            width: 120,
            render: value => value ? value : '--'
        },
        {
            title: '单机/整机',
            width: 140,
            dataIndex: 'machineType',
            render: text => text ? dict?.commodity_machine_type?.[text] : '--'
        },
        {
            title: '图文完工日期（预计）',
            width: 120,
            dataIndex: 'estimatedPictureTextCompletionDate',
            render: text => {
                return text ? dayjs(text).format('YYYY-MM-DD') : '--'
            }
        },
        {
            title: '长线物料完工（预计）',
            width: 120,
            dataIndex: 'estimatedLongTermMaterialCompletionDate',
            render: text => {
                return text ? dayjs(text).format('YYYY-MM-DD') : '--'
            }
        },

    ]
    console.log(columns.length);

    return columns
}
export { getSchema, pagination, getColumns, issuanceStatusColor }