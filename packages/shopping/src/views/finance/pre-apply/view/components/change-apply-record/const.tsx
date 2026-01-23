import { isBoolean, isNumber } from "lodash"
import { constColumnsType, RowListType, TotalType } from "./interface"
import { Tag, Tooltip, Typography } from "antd"
import { lodashToFixed } from "@/views/finance/price-apply/components/const"

export const changeTypeColor: Record<number, string> = {
    1: 'processing',
    2: 'orange',
    3: 'error',
}

// 颜色的配置
export const changeStatusColors: Record<number, string> = {
    22: '#503FA6', // 审批中
    23: '#F03C3C', // 已驳回
    70: '#45AF2E', // 生效中
    224: '#F3B617', // 变更中
    41: '#B0AEB9', // 已变更
}


const showStringByLength = (str: string, length: number, color?: string) => {
    if (!str) return ''

    return str.length > length ? (
        <Tooltip placement="topLeft" title={str} arrow={{ pointAtCenter: true }} color="#fff" styles={{ body: { color: '#333' } }}>
            <span style={{ color: color }}>{str.slice(0, length)}...</span>
        </Tooltip>
    ) : (
        str
    )
}

const totalColumns = (props: constColumnsType) => {
    const { state, navigateToView, dict, type, } = props
    // status => 1 更改 2 新增 3 删除
    const getColor = (status: number) => status === 1 ? '#f59a24' : ''

    const getColSpan = (record: any, value: number | string, text?: string | number) => {
        if (!record.showCheckbox && record.indexToRender === '合计') {
            // 合计行根据text判断是否显示
            return text ?? ''
        } else if (record.changeType === 1) {
            return <span style={{ color: '#f59a24' }}>
                {value}
            </span>
        } else {
            return value
        }
    }

    return {
        col_1: {
            title: '序号',
            width: 70,
            fixed: 'indexKey',
            render: (text: string, record: RowListType, index: number) => {
                return text
            }
        },
        col_2: {
            title: '变更类型',
            width: 120,
            dataIndex: 'changeType',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                return text && text !== 4 ? <Tag
                    color={changeTypeColor[text] ?? ''}
                >
                    {dict?.finance_price_application_change_apply_change_type?.[text?.toString()] ?? '--'}
                </Tag> : '--'
            }
        },
        col_3: {
            title: '商品型号',
            width: 170,
            dataIndex: 'commodityModel',
            render: (text: string, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                return getColSpan(record, text ?? '--')
            }
        },
        col_4: {
            title: '商品编码',
            width: 170,
            dataIndex: 'commodityCode',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },
        col_5: {
            title: '规格',
            width: 220,
            render: (text: string, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''

                const tit = record.commoditySpecifications?.map((i: { propertyName: string, value: string }, index: number) => {
                    return record.commoditySpecifications?.[index + 1] ? `${i.propertyName}：${i.value}；` : `${i.propertyName}：${i.value}`
                })
                return record.commoditySpecifications?.length > 0 ?
                    <Tooltip
                        styles={{ body: { color: '#333' }, root: { minWidth: '300px', maxWidth: '450px' } }}
                        placement="topLeft"
                        title={<div style={{ padding: '12px' }}>
                            <div>{record.displayName}</div>
                            <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}>
                            </div>
                            <div>{tit}</div>
                        </div>}
                        color="#fff"
                    >
                        {showStringByLength(record.displayName, 12, getColor(record.changeType))}
                    </Tooltip> :
                    getColSpan(record, '--')
            }
        },
        col_6: {
            title: '生产用编码',
            width: 170,
            dataIndex: 'productionCode',
            render: (text: string, record: any) => {
                return getColSpan(record, text ?? '--')
            }
        },
        col_7: {
            title: '单位',
            width: 70,
            dataIndex: 'unit',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },
        col_8: {
            title: '是否标品',
            width: 100,
            dataIndex: 'attribute',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''

                const color = getColor(record.changeType)
                return <span style={color ? { color: color } : { color: text == 1 ? '#5790FF' : '#f59a24', fontWeight: 'bold' }}>
                    {dict?.commodity_attribute?.[`${text}`] ?? '--'}
                </span>

            }
        },
        col_9: {
            title: '是否定制',
            width: 100,
            dataIndex: 'isCustomization',
            render: (text: boolean, record: any) => {
                const val = text ? '定制' : '非定制'
                return getColSpan(record, val)
            }
        },
        col_10: {
            title: '询价单号',
            width: 200,
            dataIndex: 'consultCode',
            render: (text: boolean, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''

                return <div>
                    {record.consultCode && record.consultId
                        ? <Typography.Link onClick={async () => {
                            const params = {
                                id: record.consultId,
                                status: 90,
                                type: 'inquiry',
                                tabName: 'device',
                                sysCRM: true
                            }
                            if (record.commodityClassification === 2) { // 货期咨询id
                                navigateToView?.('/consult/consult-order', params)
                            } else { // 价格咨询id
                                navigateToView?.('/consult/consult-price/device/view', params)
                            }
                        }}>{record.consultCode ?? '--'}
                        </Typography.Link> :
                        <span style={record.changeType === 1 ? { color: '#f59a24' } : {}}>
                            --
                        </span>
                    }
                </div>
            }
        },
        col_11: {
            title: '原批复数量',
            width: 120,
            align: 'right',
            dataIndex: 'originApprovedQuantity',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? text : '--'
                return getColSpan(record, val, text)
            }
        },
        col_12: {
            title: '已使用数量',
            width: 120,
            dataIndex: 'alreadyOrderQuantity',
            align: 'right',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? text : '--'
                return getColSpan(record, val, isNumber(text) ? text : text ?? '--')
            }
        },
        col_13: {
            title: '原批复单价(元)',
            width: 150,
            align: 'right',
            dataIndex: 'originApprovedUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        col_14: {
            title: '原批复总额(元)',
            width: 150,
            align: 'right',
            dataIndex: 'totalOriginApprovedUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const show = record.changeType === 1 ? false : true
                const val = show && record.originApprovedUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                return getColSpan(record, val, text)

            }
        },
        col_15: {
            title: '原批复提货方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'originApprovedConsignorUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        col_16: {
            title: '原批复提货方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalOriginApprovedConsignorUnitPrice',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const show = record.changeType === 1 ? false : true
                const val = show && record.originApprovedConsignorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedConsignorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                return getColSpan(record, val, text)
            }
        },
        col_17: {
            title: '原执行方单价(元)',
            width: 150,
            align: 'right',
            dataIndex: 'originExecutorUnitPrice',
            render: (text: number, record: any) => {
                // 变更类型=新增'
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }

        },
        col_18: {
            title: '原执行方总额(元)',
            width: 150,
            align: 'right',
            dataIndex: 'totalOriginExecutorUnitPrice',
            render: (text: string, record: any) => {
                // 变更类型=新增'
                const show = record.changeType === 1 ? false : true
                const val = show && record.originExecutorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originExecutorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                return getColSpan(record, val, text)
            }
        },
        col_19: {
            title: '变更数量',
            width: 120,
            align: 'right',
            dataIndex: 'applicationQuantity',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text
                // 变更状态=更改 || 变更数量 != 批复数量 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.applicationQuantity !== record.originApprovedQuantity) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? text : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        col_20: {
            title: '变更单价(元)',
            width: 120,
            align: 'right',
            dataIndex: 'applicationUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                // 变更状态=更改 || 变更数量 != 批复数量 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.applicationUnitPrice !== record.originApprovedUnitPrice) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        col_21: {
            title: '变更总额(元)',
            width: 120,
            align: 'right',
            dataIndex: 'totalPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text
                const originval = record.originApprovedUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                const val = record.applicationUnitPrice && record.applicationQuantity ? `${lodashToFixed(Number(record.applicationUnitPrice) * Number(record.applicationQuantity))}` : '--'
                // 变更状态=新增 || 变更状态=更改 && 变更总额 != 批复总额 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && originval !== val) ? '#f59a24' : ''
                return <span style={{ color: color }}>
                    {record.changeType === 3 ? '--' : val}
                </span>
            }
        },
        col_22: {
            title: '变更提货方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'consignorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                // 变更状态=更改 || 变更数量 != 批复数量 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.consignorUnitPrice !== record.originApprovedConsignorUnitPrice) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        col_23: {
            title: '变更提货方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalConsignorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text
                const originval = record.originApprovedConsignorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originApprovedConsignorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                const val = record.consignorUnitPrice && record.applicationQuantity ? `${lodashToFixed(Number(record.consignorUnitPrice) * Number(record.applicationQuantity))}` : '--'
                // 变更状态=新增 || 变更状态=更改 && 变更提货方总额 != 批复提货方总额总额 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && originval !== val) ? '#f59a24' : ''
                return <span style={{ color: color }}>
                    {record.changeType === 3 ? '--' : val}
                </span>
            }
        },
        col_24: {
            title: '变更执行方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'executorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                // 变更状态=更改 || 变更执行方单价 != 原执行方单价 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && record.executorUnitPrice !== record.originExecutorUnitPrice) ? '#f59a24' : ''
                // 变更类型=删除 => '--'
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return <span style={{ color: color }}>
                    {val}
                </span>
            }
        },
        col_25: {
            title: '变更执行方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalExecutorUnitPrice',
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return text
                const originval = record.originExecutorUnitPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originExecutorUnitPrice) * Number(record.originApprovedQuantity))}` : '--'
                const val = record.executorUnitPrice && record.applicationQuantity ? `${lodashToFixed(Number(record.executorUnitPrice) * Number(record.applicationQuantity))}` : '--'
                // 变更状态=新增 || 变更状态=更改 && 变更执行方总额 != 原变更执行方总额 => 高亮
                const color = record.changeType === 1 || (record.changeType === 2 && originval !== val) ? '#f59a24' : ''
                return <span style={{ color: color }}>
                    {record.changeType === 3 ? '--' : val}
                </span>
            }
        },
        col_26: {
            title: '批复数量',
            width: 120,
            align: 'right',
            dataIndex: 'approvedQuantity',
            render: (text: string, record: any) => {
                const val = record.changeType === 3 ? '--' : isNumber(text) ? text : '--'
                return getColSpan(record, val, text)
            }
        },
        col_27: {
            title: '批复单价(元)',
            width: 120,
            align: 'right',
            dataIndex: 'approvedUnitPrice',
            render: (text: string, record: any) => {
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        col_28: {
            title: '批复总额(元)',
            width: 120,
            align: 'right',
            dataIndex: 'totalApprovedUnitPrice',
            render: (text: string, record: any) => {
                const price = record.approvedQuantity && record.approvedUnitPrice ? lodashToFixed(Number(record.approvedQuantity) * Number(record.approvedUnitPrice)) : '--'
                const applicationQuantity = record.changeType === 3 ? '--' : price
                return getColSpan(record, applicationQuantity, text)
            }
        },
        col_29: {
            title: '批复提货方单价(元)',
            width: 170,
            align: 'right',
            dataIndex: 'approvedConsignorUnitPrice',
            render: (text: string, record: any) => {
                const val = record.changeType === 3 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        col_30: {
            title: '批复提货方总额(元)',
            width: 170,
            align: 'right',
            dataIndex: 'totalApprovedConsignorUnitPrice',
            render: (text: string, record: any) => {
                const price = record.approvedQuantity && record.approvedConsignorUnitPrice ? lodashToFixed(Number(record.approvedQuantity) * Number(record.approvedConsignorUnitPrice)) : '--'
                const applicationQuantity = record.changeType === 3 ? '--' : price
                return getColSpan(record, applicationQuantity, text)
            }
        },
        col_31: {
            title: '相近机型型号',
            width: 150,
            dataIndex: 'similarModel',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },
        col_32: {
            title: '相近机型编码',
            width: 150,
            dataIndex: 'similarCode',
            render: (text: string, record: any) => getColSpan(record, text ?? '--')
        },
        col_33: {
            title: '关联咨询单',
            width: 170,
            dataIndex: 'consultationOrder',
            render: (text: string, record: any) => {
                return <Typography.Link>{text ?? '--'}</Typography.Link>
            }
        },
        col_34: {
            title: '原合同单价(元)',
            width: 150,
            align: 'right',
            dataIndex: 'originContractPrice',
            render: (text: number, record: any) => {
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        col_35: {
            title: '原合同总额(元)',
            width: 150,
            align: 'right',
            dataIndex: 'totalOriginContractPrice',
            render: (text: string, record: any) => {
                const show = record.changeType === 1 ? false : true
                const val = show && record.originContractPrice && record.originApprovedQuantity ? `${lodashToFixed(Number(record.originContractPrice) * Number(record.originApprovedQuantity))}` : '--'
                return getColSpan(record, val, text)
            }
        },
        col_36: {
            title: '变更合同单价(元)',
            width: 150,
            align: 'right',
            dataIndex: 'changeOriginContractPrice',
            render: (text: number, record: any) => {
                const val = record.changeType === 1 ? '--' : isNumber(text) ? lodashToFixed(text) : '--'
                return getColSpan(record, val)
            }
        },
        col_37: {
            title: '变更合同总额(元)',
            width: 150,
            align: 'right',
            dataIndex: 'totalChangeOriginContractPrice',
            render: (text: string, record: any) => {
                const show = record.changeType === 1 ? false : true
                const val = show && record.changeOriginContractPrice && record.applicationQuantity ? `${lodashToFixed(Number(record.changeOriginContractPrice) * Number(record.applicationQuantity))}` : '--'
                return getColSpan(record, val, text)
            }
        },
    }
}

export const getTabColumns = (
    props: constColumnsType
) => {
    const { state, detail, type, approvalConfig } = props
    const columns = totalColumns(props)
    const viwe: Record<string, boolean> = {
        // 提货方 != 受理方
        showconsignorUnitPrice: detail?.consignorChannelOutletsId != detail?.receiverCompanyId,
        // 提货方 != 执行方
        showExecutorUnitPrice: detail?.consignorChannelOutletsId != detail?.executiveSubject,
        showExecutorUnitPrice_1: detail?.consignorChannelOutletsId !== detail?.executiveSubject && detail?.executiveSubjectSource != 3,
        // 执行方来源 != 客户 等价于报价单的客户类型 != 直签工程商 
        showCustomerType: Number(detail?.executiveSubjectSource) != 3,
        default: type === 'default', // 默认列表
        // 1.渠道公司申报 2.总部经营部门申报 3.总部战略项目申报
        type_1: [1].includes(detail?.sceneType),
        type_2: [2].includes(detail?.sceneType),
        type_3: [3].includes(detail?.sceneType),

    }
    return [
        columns.col_1, // 序号
        columns.col_2, // 变更类型
        // 关联咨询单
        ...(viwe.type_1 ? [columns.col_33] : []),
        columns.col_3, // 商品型号
        columns.col_4, // 商品编码
        columns.col_5, // 规格
        columns.col_6, // 生产用编码
        columns.col_7, // 单位
        columns.col_8, // 是否标品
        columns.col_9, // 是否定制
        columns.col_10, // 询价单号
        columns.col_11, // 原批复数量
        columns.col_12, // 已使用数量
        columns.col_13, // 原批复单价
        columns.col_14, // 原批复总额
        // 原批复提货方单价 // 原批复提货方总额 提货方 != 受理方
        ...(viwe.showconsignorUnitPrice ? [columns.col_15, columns.col_16] : []),
        // 原执行方单价 // 原执行方总额 提货方 != 执行方, 客户类型 != 直签工程商
        ...((viwe.type_1 && viwe.showExecutorUnitPrice_1) || (viwe.type_3 && viwe.showExecutorUnitPrice && viwe.showCustomerType) ? [columns.col_17, columns.col_18] : []),
        // 原合同单价/总额
        ...(viwe.type_1 ? [columns.col_34, columns.col_35] : []),
        columns.col_19, // 变更数量
        columns.col_20, // 变更单价
        columns.col_21, // 变更总额
        // 变更提货方单价 // 变更提货方总额 提货方 != 受理方
        ...(viwe.showconsignorUnitPrice ? [columns.col_22, columns.col_23] : []),
        // 变更执行方单价 // 变更执行方总额 提货方 != 执行方, 客户类型 != 直签工程商
        ...((viwe.type_1 && viwe.showExecutorUnitPrice_1) || (viwe.type_3 && viwe.showExecutorUnitPrice && viwe.showCustomerType) ? [columns.col_24, columns.col_25] : []),
        // 变更合同单价/总额
        ...(viwe.type_1 ? [columns.col_36, columns.col_37] : []),
        // 批复数量 // 批复单价 // 批复总额 
        ...(detail.approvalPass ? [columns.col_26, columns.col_27, columns.col_28] : []),
        // 批复提货方单价 // 批复提货方总额
        ...(viwe.type_3 && viwe.showconsignorUnitPrice && detail.approvalPass ? [columns.col_29, columns.col_30] : []),
        columns.col_31, // 相近机型型号
        columns.col_32, // 相近机型编码
    ]
}

const numericFields = [
    'to_applicationQuantity',
    'to_alreadyOrderQuantity',
    'to_originApprovedQuantity',
    'to_approvedQuantity',
    'to_totalOriginApprovedUnitPrice',
    'to_totalOriginApprovedConsignorUnitPrice',
    'to_totalOriginExecutorUnitPrice',
    'to_totalPrice',
    'to_totalConsignorUnitPrice',
    'to_totalExecutorUnitPrice',
    'to_totalApprovedUnitPrice',
    'to_totalApprovedConsignorUnitPrice',
] as const;

const totalNumber = [
    'to_applicationQuantity',
    'to_alreadyOrderQuantity',
    'to_originApprovedQuantity',
    'to_approvedQuantity',
]


const getNum = (num: number) => {
    return Number(num) > 0 ? Number(num) : 0
}

const getMul = (num1: number, num2: number) => {
    return Number(num1) > 0 && Number(num2) > 0
        ? Number(num1) * Number(num2)
        : 0
}

export const getSummarys = (rowSelect: RowListType[]) => {
    const total: { [key: string]: any } = {
        to_originApprovedQuantity: 0, // 原批复数量
        to_alreadyOrderQuantity: 0, // 已下单数量
        to_totalOriginApprovedUnitPrice: 0, // 原批复总额
        to_totalOriginApprovedConsignorUnitPrice: 0, // 原批复提货方总额
        to_totalOriginExecutorUnitPrice: 0, // 原执行方总额
        to_applicationQuantity: 0, // 变更数量
        to_totalPrice: 0, // 变更总额
        to_totalConsignorUnitPrice: 0, // 变更提货方总额
        to_totalExecutorUnitPrice: 0, // 变更执行方总额
        to_approvedQuantity: 0, // 批复数量
        to_totalApprovedUnitPrice: 0, // 批复总额
        to_totalApprovedConsignorUnitPrice: 0, // 批复提货方总额
        to_totalOriginContractPrice: 0, // 原合同总额
        to_totalChangeOriginContractPrice: 0, // 变更合同总额

    }
    const getSummary = (list: any[]) => {
        list?.forEach((item: any) => {
            total.to_originApprovedQuantity += getNum(item.originApprovedQuantity)
            total.to_alreadyOrderQuantity += getNum(item.alreadyOrderQuantity)
            total.to_totalOriginApprovedUnitPrice += getMul(item.originApprovedQuantity, item.originApprovedUnitPrice)
            total.to_totalOriginApprovedConsignorUnitPrice += getMul(item.originApprovedQuantity, item.originApprovedConsignorUnitPrice)
            total.to_totalOriginExecutorUnitPrice += getMul(item.originApprovedQuantity, item.originExecutorUnitPrice)
            total.to_applicationQuantity += getNum(item.applicationQuantity)
            total.to_totalPrice += getMul(item.applicationQuantity, item.applicationUnitPrice)
            total.to_totalConsignorUnitPrice += getMul(item.applicationQuantity, item.consignorUnitPrice)
            total.to_totalExecutorUnitPrice += getMul(item.applicationQuantity, item.executorUnitPrice)
            total.to_approvedQuantity += getNum(item.approvedQuantity)
            total.to_totalApprovedUnitPrice += getMul(item.approvedQuantity, item.approvedUnitPrice)
            total.to_totalApprovedConsignorUnitPrice += getMul(item.approvedQuantity, item.approvedConsignorUnitPrice)
            total.to_totalOriginContractPrice += getMul(item.originContractPrice, item.originApprovedQuantity)
            total.to_totalChangeOriginContractPrice += getMul(item.changeOriginContractPrice, item.applicationQuantity)

        })
    }
    getSummary(rowSelect)
    // 如果值为0，则显示 '--'
    numericFields.forEach(field => {
        const val = total[field];
        if (field === 'to_alreadyOrderQuantity') {
            total[field] = val ?? '0'
        } else if (typeof val === 'number' && val > 0) {
            total[field] = totalNumber.includes(field) ? Number(val) : lodashToFixed(val);
        } else {
            total[field] = '--';
        }
    });

    // console.log("** ~~ total:", total)
    return total
}

export const getDataAndTotal = (rowSelect: RowListType[], total: TotalType, deleteList: RowListType[], totalDeL: TotalType, type: string,) => {
    const list = rowSelect.map((i, index) => {
        return {
            ...i,
            indexToRender: index + 1,
            showCheckbox: true,
        }
    })

    // 把合计的数据拼接到data, {to_price: 0} => {price: 0}
    const rawEntries = Object.entries(total)
        .filter(([key]) => key.startsWith('to_'))
        .map(([key, value]) => [key.slice(3), value] as const);

    const dynamicPart = Object.fromEntries(rawEntries) as Omit<TotalType, 'index'>;
    // 添加合计行
    const listTotal: TotalType = {
        ...dynamicPart,
        key: 'defaultKey',
        indexToRender: '合计',
        showCheckbox: false,
    };
    const listDel = deleteList?.map((i, index) => {
        return {
            ...i,
            indexToRender: index + 1,
            showCheckbox: false,
        }
    }) as RowListType[]
    const rawEntriesDel = Object.entries(totalDeL)
        .filter(([key]) => key.startsWith('to_'))
        .map(([key, value]) => [key.slice(3), value] as const);

    const dynamicPartDel = Object.fromEntries(rawEntriesDel) as Omit<TotalType, 'index'>;

    const listTotalDel: TotalType = {
        ...dynamicPartDel,
        key: 'classIIKey',
        indexToRender: '合计',
        showCheckbox: false,
    };

    return [
        ...(list?.length > 0 ? [...list, listTotal] : []),
        ...(listDel?.length > 0 ? [...listDel, listTotalDel] : [])
    ]
}


