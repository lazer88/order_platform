import { Schema, SchemaBase } from "@/components/form-render"
import { CN_BOOLEAN, CN_DEFAULT, REG_EXP } from "@/const"
import { ColumnsType } from "antd/lib/table"
import { MaterialColumns } from "./interface"
import { DatePicker, Form, Input, InputNumber, Select, Space, Typography } from "antd"
import AuthWrapper from "@/components/auth-wrapper"
import dayjs from "dayjs"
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
            searchBtn: {
                type: 'html',
                widget: 'searchBtnPage',
                span: 12,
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
    const columns: ColumnsType<MaterialColumns> = [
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
            width: 120,
            dataIndex: 'commodityModel'
        },
        {
            title: '单机/整机',
            width: 140,
            dataIndex: 'machineType',
            render: text => text ? dict?.commodity_machine_type?.[text] : '--'
        },
        {
            title: '物料齐套日期（预计）',
            width: 160,
            dataIndex: 'termAllTime'
        }
    ]
    console.log(columns.length);

    return columns
}
export { getSchema, pagination, getColumns, issuanceStatusColor }