import { Schema } from "@/components/form-render"
import { ColumnsType, Popover, RangePickerProps } from "@shared/deps/antd"
import { IOperationLogItem } from "./interface"
import { getTreesFromUsageScenario } from "@/api/order-management/shipment-tracking"
import DictHandler, { ObjectMapStructure } from "@/utils/dict.handler"
import Actions from "./components/actions"
import dayjs from "@shared/deps/dayjs"
import { getTopOrgList } from "@/api/system/operation-log"

const keys = `tool_operation_log_client_type,tool_operation_log_module,tool_operation_log_order_client_action,tool_operation_log_order_management_action`
const dict = await DictHandler(keys, {
    structure: ObjectMapStructure
})

const company = await getTopOrgList().then((res: any) => {
    let company = []
    for (let i in res.data) {
        let item = {
            value: res.data[i].id,
            label: res.data[i].name
        }
        company.push(item)
    }
    return company
})

const disabledDate: RangePickerProps['disabledDate'] = current => {
    return current && current > dayjs().endOf('day')
}

// key传menu，1-订货平台 2-订单管理系统
const systemTabs = [
    {
        label: '订货平台',
        key: '1'
    },
    {
        label: '订单管理系统',
        key: '2'
    }
]

const rootOrgTreeHandler = () => {
    return new Promise(resolve => {
        getTreesFromUsageScenario({ rangeType: 1 })
            .then(({ data }) => {
                resolve(data)
            })
            .catch(() => {
                resolve([])
            })
    })
}

const rootOrgTree = await rootOrgTreeHandler()

const logSchema = (key: string) => {
    const filterString = key === '1' ? '订单客户端' : '订单管理端'
    const schema: Record<string, Schema> = {
        clientTypeList: {
            type: 'string',
            title: '端口',
            placeholder: '请选择',
            widget: 'select',
            props: {
                options: dict?.map?.tool_operation_log_client_type ?? []
            }
        },
        moduleList: {
            type: 'array',
            title: '功能模块',
            placeholder: '请选择',
            widget: 'select',
            props: {
                mode: 'multiple',
                options: dict?.map?.tool_operation_log_module?.filter(item => item.label?.includes?.(filterString))?.map(item => {
                    return {
                        ...item,
                        label: item?.label?.replace(`${filterString}-`, '')
                    }
                }) ?? []
            }
        },
        operatorNameAllLike: {
            type: 'string',
            title: '操作人',
            placeholder: '请输入',
            max: 16,
        },
        owningCompanyList: {
            type: 'array',
            title: '所属公司',
            placeholder: '请选择',
            widget: 'select',
            props: {
                mode: 'multiple',
                options: company ?? []
            }

            // type: 'array',
            // title: '所属公司',
            // placeholder: '请选择所属公司',
            // widget: 'treeSelect',
            // props: {
            //     allowClear: true,
            //     showSearch: true,
            //     multiple: true,
            //     fieldNames: {
            //         value: 'rootOrgId',
            //         label: 'name',
            //         children: 'children'
            //     },
            //     treeNodeFilterProp: 'name',
            //     popupMatchSelectWidth: false,
            //     treeData: rootOrgTree
            // }
        },
        businessFlagAllLike: {
            type: 'string',
            title: '单据号',
            placeholder: '请输入',
            max: 100,
        },
        operationActionList: {
            type: 'array',
            title: '操作动作',
            placeholder: '请选择',
            widget: 'select',
            props: {
                mode: 'multiple',
                options: key === '1' ? dict?.map?.tool_operation_log_order_client_action : dict?.map?.tool_operation_log_order_management_action
            }
        },
        operationTime: {
            type: 'array',
            title: '操作时间',
            widget: 'dateRange',
            props: {
                disabledDate
            }
        },
    }
    return schema
}

const columnsList = (key: string) => {
    const filterString = key === '1' ? '订单客户端' : '订单管理端'
    const columns: ColumnsType<IOperationLogItem> = [
        {
            title: '序号',
            width: 80,
            dataIndex: 'id',
            fixed: true,
            render: (text: string, record: object, index: number) => <span style={{ color: '#333' }}>{index + 1}</span>
        },
        {
            width: 120,
            title: '操作',
            dataIndex: 'btn',
            render: (_, record) => {
                return <Actions {...record} />
            }
        },
        {
            title: '端口',
            width: 80,
            dataIndex: 'clientType',
            render: value => dict?.tool_operation_log_client_type?.[value] ?? '--'
        },
        {
            title: '功能模块',
            dataIndex: 'module',
            render: value => dict?.tool_operation_log_module?.[value]?.replace(`${filterString}-`, '') ?? '--'
        },
        {
            title: '操作人',
            dataIndex: 'operatorName',
        },
        {
            title: 'IP',
            dataIndex: 'clientIp',
        },
        {
            title: '所属公司',
            dataIndex: 'owningCompanyName',
            ellipsis: { showTitle: true },
            render: value => {
                return (
                    <Popover content={value} placement="topLeft">
                        {value ?? '--'}
                    </Popover>
                )
            }
        },
        {
            title: '单据号',
            dataIndex: 'businessFlag',
        },
        {
            title: '操作动作',
            dataIndex: 'operationAction',
        },
        {
            title: '操作时间',
            dataIndex: 'operationTime',
            render: value => {
                return dayjs(value).format('YYYY-MM-DD HH:mm:ss')
            }
        },
        {
            title: '操作内容',
            dataIndex: 'operationContent',
        },
        {
            title: '备注',
            dataIndex: 'remark',
            render: value => {
                return (
                    <Popover content={value} placement="topLeft">
                        {value ?? '--'}
                    </Popover>
                )
            }
        },
    ]
    return columns
}



export {
    systemTabs,
    logSchema,
    columnsList
}