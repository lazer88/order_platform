import { message, Switch, Table, Tooltip, Typography } from "antd"
import { calculateSummary, getStatusColor, totalNumList } from "./config"
import { PriceListProps, PriceListType } from "./interface"
import { isBoolean } from "lodash"
import { getBtnJurisdiction } from "@/utils/common"
import { isNumber, round } from "lodash"
import modules from './index.module.scss'
import { lodashToFixed, textAlignEnd } from "@/views/finance/price-apply/components/const"

const getNumtoString = (num: any, type: 'number' | 'price') => {
    if (Number(num) > 0) return type === 'number' ? num : round(num, 2).toFixed(2)
    if (isNumber(num)) return '--'
    return num ?? '--'
}

const titleSpan = (title: string, show: boolean) => {
    if (show) {
        return <span>
            <span className={modules.span}></span>
            {title}
        </span>
    }
    return title
}

const getNum = (num_1: number | string, num_2: number | string) => num_1 && num_2 ? lodashToFixed(Number(num_1) * Number(num_2)) : '--';

export const getCol = ({
    dict,
    detail,
    todoTask,
    changeStatus,
    toNavigate
}: PriceListProps) => {
    const col = {
        col_1: {
            title: '序号',
            width: 70,
            render: (text: string, record: PriceListType, index: number) => <span style={{color: 'rgba(0, 0, 0, 0.88)'}}>{ index + 1 }</span>
        }
        ,
        col_2: {
            title: '操作',
            width: 100,
            dataIndex: 'status',
            render: (text: number, record: PriceListType) => {
                return [67, 70, 68, 33].includes(detail?.status ?? 0) ? (
                    <Switch
                        size="small"
                        disabled={[39].includes(detail?.status ?? 0)}
                        checked={text === 95}
                        checkedChildren="已启用"
                        unCheckedChildren="已禁用"
                        onChange={val => changeStatus?.(val, record)}
                    />
                ) : text ? <span style={{ color: getStatusColor(text), fontWeight: 'bold' }}>
                    {dict?.finance_forecast_quotation_price_list_status?.[text]}
                </span> : ''
            }
        },
        col_3: {
            title: '关联咨询单',
            width: 170,
            dataIndex: 'consultItemCode',
            render: (text: string, record: PriceListType) => text ?? '--'
        },
        col_4: {
            title: '关联报价单',
            width: 170,
            dataIndex: 'quotationCode',
            render: (text: string, record: PriceListType) => text ?? ''
        },
        col_5: {
            title: '商品型号',
            width: 160,
            dataIndex: 'commodityModel',
            render: (text: string, record: PriceListType) => text ? text : ''
        },
        col_6: {
            title: '商品编码',
            width: 170,
            dataIndex: 'commodityCode',
            render: (text: string, record: PriceListType) => text ? text : '--'
        },
        col_7: {
            title: '规格',
            width: 170,
            render: (text: string, record: PriceListType) => {
                let tit = ''
                const list = record.propertyPairVOList || record.commoditySpecificationList
                if (list) {
                    
                    list?.map((i: { propertyName: string; value: string; name?: string }, index: number) => {
                        tit += list?.[index + 1]
                            ? `${i.propertyName || i.name} : ${i.value},`
                            : `${i.propertyName || i.name} : ${i.value}`
                    })
                }
                return list?.length > 0 ? (
                    <Tooltip
                        styles={{
                            root: {
                                minWidth: '300px',
                                maxWidth: '450px'
                            },
                            body: {
                                color: '#333'
                            }
                        }}
                        placement="topLeft"
                        title={
                            <div style={{ padding: '12px' }}>
                                <div>{record.displayName}</div>
                                <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                                <div>{tit}</div>
                            </div>
                        }
                        color="#fff"
                    >
                        {record.displayName?.length > 12
                            ? `${record.displayName.slice(0, 12)}...`
                            : record.displayName}
                    </Tooltip>
                ) : (
                    record.displayName || '--'
                )
            }
        },
        col_8: {
            title: '生产用编码',
            width: 170,
            dataIndex: 'productionCode',
            render: (text: string, record: PriceListType) => (text ? text : '--')
        },
        col_9: {
            title: '单位',
            width: 70,
            dataIndex: 'unit'
        },
        col_10: {
            title: '是否标品',
            width: 100,
            dataIndex: 'attribute',
            render: (text: number) => (
                <span style={{ color: text == 1 ? '#503FA6' : '#F1761C', fontWeight: 'bold' }}>
                    {dict?.commodity_attribute?.[text] ?? ''}
                </span>
            )
        },
        col_11: {
            title: '是否定制',
            width: 100,
            dataIndex: 'isCustomization',
            render: (text: boolean, record: PriceListType) => {
                return isNumber(text) ? text ? '定制' : '非定制' : '--'
            }
        },
        col_12: {
            title: '询价单号',
            width: 200,
            dataIndex: 'inquiryItemCode',
            render: (text: string, record: PriceListType) => {
                // return <Typography.Link
                //     onClick={async () => {

                //         toNavigate?.({ id: 817, type: 6 })
                //         // toNavigate?.({ id: 2265, type: 5 })
                //     }}
                // >
                //     {'test2268'}
                // </Typography.Link>
                return record.inquiryItemCode ? (
                    <Typography.Link
                        onClick={async () => {
                            toNavigate?.({ id: record.inquiryId, type: record.inquiryType ?? 0 })
                        }}
                    >
                        {record.inquiryItemCode}
                    </Typography.Link>
                ) : (
                    '--'
                )
            }
        },
        col_13: {
            title: '批复数量',
            width: 120,
            total: true,
            align: 'right',
            dataIndex: 'approvedQuantity',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'number')
        },
        col_14: {
            title: '批复单价(元)',
            width: 120,
            align: 'right',
            dataIndex: 'approvedUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_15: {
            title: '批复总额(元)',
            width: 120,
            total: true,
            align: 'right',
            dataIndex: 'totalApproved',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.approvedUnitPrice) * Number(record.approvedQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_16: {
            title: '批复提货方单价(元)',
            width: 160,
            align: 'right',
            dataIndex: 'approvedConsignorUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_17: {
            title: '批复提货方总额(元)',
            width: 160,
            total: true,
            align: 'right',
            dataIndex: 'totalApprovedConsignorUnitPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.approvedConsignorUnitPrice) * Number(record.approvedQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_18: {
            title: '已用数量',
            width: 100,
            align: 'right',
            dataIndex: 'usedQuantity',
            total: true,
            render: (text: number, record: PriceListType) => isNumber(text) ? text : '--'
        },
        col_19: {
            title: '可用数量',
            width: 100,
            align: 'right',
            dataIndex: 'usedQtys',
            total: true,
            render: (text: number, record: PriceListType) => {
                const num = Number(record.approvedQuantity || 0) - Number(record.usedQuantity || 0)
                return num > 0 ? num : 0
            }
        },
        col_20: {
            title: '申请数量',
            width: 145,
            total: true,
            align: 'right',
            dataIndex: 'applicationQuantity',
            render: (text: string, record: PriceListType) =>
                (record.originApprovedQuantity != record.applicationQuantity) && record.applicationQuantity && record?.changeType == 2 ?
                <span style={{ color: '#f59a24' }}>{getNumtoString(text, 'number') }</span> : getNumtoString(text, 'number')
                
        },
        col_21: {
            title: '申请单价(元)',
            width: 130,
            align: 'right',
            dataIndex: 'applicationUnitPrice',
            render: (text: string, record: PriceListType) => (record.originApprovedUnitPrice != record.applicationUnitPrice) && record.applicationUnitPrice && record?.changeType == 2?
                <span style={{ color: '#f59a24' }}>{getNumtoString(text, 'price') }</span> : getNumtoString(text, 'price')
                
        },
        col_22: {
            title: '申请总额(元)',
            width: 120,
            total: true,
            align: 'right',
            dataIndex: 'totalPrice',
            // render: (text: number, record: PriceListType) => {
            //     const val = record.applicationUnitPrice && record.applicationQuantity
            //         ? Number(record.applicationUnitPrice) * Number(record.applicationQuantity)
            //         : 0
            //     return getNumtoString(val, 'price')
            // },
            render: (text: string, record: PriceListType) => {
                const val = record.applicationUnitPrice && record.applicationQuantity
                    ? Number(record.applicationUnitPrice) * Number(record.applicationQuantity)
                    : 0
                const origin = record.originApprovedQuantity && record.originApprovedUnitPrice
                    ? Number(record.originApprovedQuantity) * Number(record.originApprovedUnitPrice)
                    : 0
             return   (origin != val) && val && record?.changeType == 2?
                    <span style={{ color: '#f59a24' }}>{getNumtoString(val, 'price')}</span> : getNumtoString(val, 'price')
            }
        },
        col_23: {
            title: '浮动点位(基于基准价)',
            width: 185,
            dataIndex: 'price',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const num = record.applicationUnitPrice && record.standardPrice
                    ? ((Number(record.applicationUnitPrice) - Number(record.standardPrice)) / Number(record.standardPrice)) * 100
                    : '--'
                // 非定制有基准价
                return !record.isCustomizable && record.standardPrice
                    ? isNumber(num)
                        ? `${lodashToFixed(num)}%(${record.standardPrice})`
                        : `--(${record.standardPrice})`
                    : '--'
            }
        },
        col_24: {
            title: '提货方单价(元)',
            width: 140,
            align: 'right',
            dataIndex: 'consignorUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_25: {
            title: '提货方总额(元)',
            width: 140,
            total: true,
            align: 'right',
            dataIndex: 'totalConsignorUnitPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.consignorUnitPrice) * Number(record.applicationQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_26: {
            title: '执行方单价(元)',
            width: 140,
            align: 'right',
            dataIndex: 'executorUnitPrice',
            render: (text: string, record: PriceListType) => (record.originExecutorUnitPrice != record.executorUnitPrice) && record.executorUnitPrice && record?.changeType == 2?
                <span style={{ color: '#f59a24' }}>{getNumtoString(text, 'price') }</span> : getNumtoString(text, 'price')
                
        },
        col_27: {
            title: '执行方总额(元)',
            width: 140,
            align: 'right',
            total: true,
            dataIndex: 'totalExecutorUnitPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.executorUnitPrice) * Number(record.applicationQuantity)
                const origin = Number(record.originExecutorUnitPrice) * Number(record.applicationQuantity)
                return (num != origin) && num && record?.changeType == 2? <span style={{ color: '#f59a24' }}>{getNumtoString(num, 'price') }</span> : getNumtoString(text, 'price')
            }
        },
        col_28: {
            title: '合同单价(元)',
            width: 160,
            align: 'right',
            dataIndex: 'contractUnitPrice',
            render: (text: string, record: PriceListType) => getNumtoString(text, 'price')
        },
        col_29: {
            title: '合同总额(元)',
            width: 160,
            total: true,
            align: 'right',
            dataIndex: 'totalContractPrice',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.contractUnitPrice) * Number(record.applicationQuantity)
                return getNumtoString(num, 'price')
            }
        },
        col_30: {
            title: '相近机型型号',
            width: 160,
            dataIndex: 'similarModel',
            editTable: todoTask?.editableFieldTags?.includes('similarModel') && todoTask?.taskId,
            render: (text: string, record: PriceListType) => text ?? '--'
        },
        col_31: {
            title: '相近机型编码',
            width: 160,
            dataIndex: 'similarCode',
            editTable: todoTask?.editableFieldTags?.includes('similarCode') && todoTask?.taskId,
            render: (text: string, record: PriceListType) => text ?? '--'
        },
        col_32:todoTask?.visibleFieldTags?.includes('resourceCategory') ?{ 
            title: titleSpan('申报类型', !!(todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId)),
            width: 152,
            dataIndex: 'declarationType',
            align: `${todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId ? 'center' : 'left'}`,
            editTable: todoTask?.editableFieldTags?.includes('declarationType') && todoTask?.taskId,
            render: (text: string, record: PriceListType) => {
                return text ? `${dict?.finance_price_application_declaration_type?.[text.toString()]}` : '--'
            }
        }: {},
        col_33: todoTask?.visibleFieldTags?.includes('resourceCategory') ?{
            title: <span>资源品类</span>,
            width: 152,
            dataIndex: 'resourceCategory',
            editTable: todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId,
            align: `${todoTask?.editableFieldTags?.includes('resourceCategory') && todoTask?.taskId ? 'center' : 'left'}`,
            render: (text: string, record: PriceListType) => {
                console.log(typeof text, dict?.finance_price_application_resource_category)
                return !!text &&text!= 'null' ? `${dict?.finance_price_application_resource_category?.[text.toString()]}` : '--'
            }
        }: {},
        col_34: todoTask?.visibleFieldTags?.includes('adjustPrice')? {
            title: titleSpan('调整单价(元)', !!(todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId)),
            width: 145,
            dataIndex: 'adjustPrice',
            editTable: todoTask?.editableFieldTags?.includes('adjustPrice') && todoTask?.taskId,
            align: 'right',
            render: (text: string, record: PriceListType) => text ? `${lodashToFixed(text)}` : '--'
        }: {},
        col_35: {
            title: textAlignEnd('调整差价(元)(相比申请单价)'),
            width: 215,
            dataIndex: 'adjustDifferenceApplicationUnitPrice',
            align: 'right',
            render: (text: string, record: any) => {
                const price =
                    Number(record.adjustPrice) > 0
                        ? Number(record.adjustPrice) - Number(record.applicationUnitPrice)
                        : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return (
                    <span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>{val}</span>
                )
            }
        },
        col_36: {
            title: '调整总额(元)',
            width: 135,
            dataIndex: 'totalAdjustPrice',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.adjustPrice) * Number(record.applicationQuantity)
                return <div style={{}}>{num ? `${lodashToFixed(num)}` : '--'}</div>
            }
        },
        col_37: {
            title: textAlignEnd('调整差额(元)(相比申请总额)'),
            width: 215,
            dataIndex: 'totalAdjustPriceAndPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const price =
                    record.adjustPrice && record.applicationUnitPrice
                        ? (Number(record.adjustPrice) - Number(record.applicationUnitPrice)) *
                        Number(record.applicationQuantity)
                        : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return <span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>{val}</span>
            }
        },
        col_38: {
            title: textAlignEnd('调整点位(基于申请单价)'),
            width: 195,
            dataIndex: 'adjustApplicationUnitPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const num = Number(record.adjustPrice) && Number(record.applicationUnitPrice)
                    ? ((Number(record.adjustPrice) - Number(record.applicationUnitPrice)) /
                        Number(record.applicationUnitPrice)) *
                    100
                    : NaN
                const val = !isNaN(num)
                    ? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})`
                    : `--(${lodashToFixed(record.applicationUnitPrice)})`
                return val
            }
        },
        col_39: {
            title: textAlignEnd('调整点位(基于基准价)'),
            width: 185,
            dataIndex: 'adjustPoint',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const num =
                    Number(record.adjustPrice) && Number(record.standardPrice)
                        ? ((Number(record.adjustPrice) - Number(record.standardPrice)) /
                            Number(record.standardPrice)) *
                        100
                        : NaN
                return record.standardPrice
                    ? !isNaN(num)
                        ? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
                        : `--(${lodashToFixed(record.standardPrice)})`
                    : '--'
            }
        },
        col_40: {
            title: titleSpan('定价单价(元)', !!todoTask?.editableFieldTags?.includes('fixedUnitPrice')),
            width: 160,
            dataIndex: 'fixedUnitPrice',
            editTable: todoTask?.editableFieldTags?.includes('fixedUnitPrice'),
            align: `${todoTask?.editableFieldTags?.includes('fixedUnitPrice') ? 'center' : 'right'}`,
            render: (text: string, record: PriceListType) => text ? lodashToFixed(text) : '--'
        },
        col_41: {
            title: textAlignEnd('定价差价(元)(相比申请单价)'),
            width: 215,
            dataIndex: 'fixedDifferenceApplicationUnitPrice',
            align: 'right',
            render: (text: string, record: any) => {
                const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const price = num > 0 ? num - Number(record.applicationUnitPrice) : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return (
                    <span style={{ color: val === '--' ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
                        {val}
                    </span>
                )
            }
        },
        col_42: {
            title: '定价总额(元)',
            width: 135,
            dataIndex: 'totalFixedUnitPrice',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const num = price * Number(record.applicationQuantity)
                return <div>{num ? `${lodashToFixed(num)}` : '--'}</div>
            }
        },
        col_43: {
            title: textAlignEnd('定价差额(元)(相比申请总额)'),
            width: 215,
            dataIndex: 'totalFixedUnitPriceAndPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const num = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? record.adjustPrice
                    : record.fixedUnitPrice
                const price = num
                    ? (Number(num) - Number(record.applicationUnitPrice)) * Number(record.applicationQuantity)
                    : 0
                const val = price !== 0 ? `${price > 0 ? '+' : ''}${lodashToFixed(price)}` : '--'
                return (
                    <span style={{ color: price === 0 ? '#000000' : price > 0 ? '#45AF2E' : '#F03C3C' }}>
                        {val}
                    </span>
                )
            }
        },
        col_44: {
            title: textAlignEnd('定价点位(基于申请单价)'),
            width: 195,
            dataIndex: 'fixedApplicationUnitPrice',
            total: true,
            align: 'right',
            render: (text: string, record: any) => {
                const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const num = price && Number(record.applicationUnitPrice)
                    ? ((price - Number(record.applicationUnitPrice)) / Number(record.applicationUnitPrice)) * 100
                    : NaN
                const val = !isNaN(num)
                    ? `${lodashToFixed(num)}%(${lodashToFixed(record.applicationUnitPrice)})`
                    : `--(${lodashToFixed(record.applicationUnitPrice)})`
                return val
            }
        },
        col_45: {
            title: textAlignEnd('定价点位(基于基准价)'),
            width: 185,
            dataIndex: 'fixedPoint',
            total: true,
            align: 'right',
            render: (text: string, record: PriceListType) => {
                const price = todoTask?.editableFieldTags?.includes('fixedUnitPrice')
                    ? Number(record.adjustPrice)
                    : Number(record.fixedUnitPrice)
                const num =
                    price && Number(record.standardPrice)
                        ? ((price - Number(record.standardPrice)) / Number(record.standardPrice)) * 100
                        : NaN
                return record.standardPrice
                    ? !isNaN(num)
                        ? `${lodashToFixed(num)}%(${lodashToFixed(record.standardPrice)})`
                        : `--(${lodashToFixed(record.standardPrice)})`
                    : '--'
            }
        },
    }
    return col
}


export const getSummary = (props: any) => {
    const { columns, currentData } = props
    const keyList: any = []
    columns?.map((i: any, index: number) => {
        keyList.push({ val: i.total ? i.dataIndex : '', ...i })
    })
    const total = calculateSummary(currentData)

    return (
        <Table.Summary fixed>
            <Table.Summary.Row>
                {keyList.map((is: any, indexs: number) => {
                    const val = indexs === 0 ?
                        (<div style={{ minWidth: '28px' }}>合计</div>) :
                        totalNumList.includes(is.val) ?
                            total[`to_${is.val}`] :
                            isNumber(total[`to_${is.val}`]) ? (
                                total[`to_${is.val}`] > 0 ? (
                                    getNumtoString(total[`to_${is.val}`], 'price')
                                ) : (
                                    '--'
                                )
                            ) :
                                (total[`to_${is.val}`])
                    const marginRight = indexs == keyList.length - 1 ? 32 : 0
                    return (
                        <Table.Summary.Cell
                            key={indexs}
                            index={indexs}
                            colSpan={1}>
                            <div
                                // ref={registerRef(is.val)}
                                style={
                                    is.val
                                        ? { textAlign: is.align, marginRight }
                                        : { marginRight }
                                }
                            >
                                {val}
                            </div>
                        </Table.Summary.Cell>
                    )
                })}
            </Table.Summary.Row>
        </Table.Summary>
    )
}