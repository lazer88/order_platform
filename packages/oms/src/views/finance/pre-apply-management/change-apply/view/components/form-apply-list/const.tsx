import { ColumnsType, Form, Input, InputNumber, Tag, Tooltip, Typography } from "@shared/deps/antd"

import { isNumber, round } from "@shared/deps/lodash"
import { Schema } from "@/components/form-render"
import { useEffect } from "react"
import { REG_EXP } from "@/const"
import { lodashToFixed, textAlignEnd } from "@/views/finance/price-apply/components/const"
import Template from "@/components/template"
import { getCol } from "@/views/finance/pre-apply-management/pre-apply/view/const"
import { PriceListType } from "@/views/finance/pre-apply-management/pre-apply/view/interface"

const UpdateNum = ({ value, onChange, num }: { value?: number; onChange?: (e: string) => void; num: string }) => {
    useEffect(() => { onChange?.(num) }, [num])
    return <span>{num}</span>
}
const getNum = (num_1: number | string, num_2: number | string) => num_1 && num_2 ? lodashToFixed(Number(num_1) * Number(num_2)) : '--';

export const getProperties = (): Schema['properties'] => ({
    commodityModel: {
        title: '商品型号',
        type: 'string',
        widget: 'input',
        span: 6,
        props: {
            placeholder: '请输入商品型号'
        }
    },
    commodityCode: {
        title: '商品编码',
        type: 'string',
        widget: 'input',
        span: 6,
        props: {
            placeholder: '请输入商品编码'
        }
    }
})
const getNumtoString = (num: any, type: 'number' | 'price') => {
    if (Number(num) > 0) return type === 'number' ? num : round(num, 2).toFixed(2)
    if (isNumber(num)) return '--'
    return num ?? '--'
}
export const commodityListColumns: (param: any) => ColumnsType<any> = ({ delFn, hasExecutorUnitPrice, sceneType, fieldName = 'priceList' }) =>
    [{
        title: '序号',
        dataIndex: 'index',
        width: 80,
        render: (_, record, index) => (record.key ?? index) + 1
    }, {
        title: '操作',
        dataIndex: 'operate',
        width: 120,
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            return <>
                <Template open={!record.alreadyUsedQuantity}>
                    <Typography.Link type="danger" onClick={() => delFn?.(realIndex)}>
                        删除
                    </Typography.Link>
                </Template>
                <Form.Item
                    name={[realIndex, 'commoditySource']}
                    hidden
                    initialValue={1}
                >
                    <Input style={{ visibility: 'hidden' }} />
                </Form.Item>
            </>
        }
    },
    ...sceneType == 1 ? [{
        title: '关联咨询单',
        width: 120,
        dataIndex: 'consultItemCode',
        render: (_: string) => _ || '--'
    }] : [],
    {
        dataIndex: 'commodityModel',
        title: '商品型号',
        width: 120,
    },
    {
        dataIndex: 'commodityCode',
        title: '商品编码',
        width: 120,
        render: (_) => _ || '--'
    }, {
        dataIndex: 'propertyList',
        title: '规格',
        width: 120,
        render: (_, record) => {
            let tit = ''
            _?.map(
                (i: { propertyName: string; propertyValue: string }, index: number) => {
                    tit += record.propertyList?.[index + 1]
                        ? `${i.propertyName} : ${i.propertyValue},`
                        : `${i.propertyName} : ${i.propertyValue}`
                }
            )
            return record.propertyList?.length > 0 ? (
                <Tooltip
                    placement="topLeft"
                    title={
                        <div style={{ padding: '12px' }}>
                            <div>{record.displayName}</div>
                            <div style={{ borderBottom: '1px solid #e6e6e6', margin: '8px 0' }}></div>
                            <div>{tit}</div>
                        </div>
                    }
                    color="#fff"
                    styles={{
                        root: { minWidth: 300, maxWidth: '450px' },
                        body: { color: '#333' }
                    }}
                >
                    {record.displayName?.length > 12
                        ? `${record.displayName.slice(0, 12)}...`
                        : record.displayName}
                </Tooltip>
            ) : (
                '--'
            )
        }

    }, {
        dataIndex: 'productionCode',
        title: '生产用编码',
        width: 120,
        render: (_) => _ || '--'
    },
    {
        dataIndex: 'unit',
        title: '单位',
        width: 120,
    },
    {
        dataIndex: 'attribute',
        title: '是否标品',
        width: 120,
        render: (_) => _ == 1 ? '标品' : '非标品'
    },
    {
        dataIndex: 'isCustomizable',
        title: '是否定制',
        width: 120,
        render: (_, record) => record.commoditySource == 1 ? '非定制' : '定制'
    },
    {
        dataIndex: 'inquiryOrderNo',
        title: '询价单号',
        width: 180,
        render: (_, record, index) => {
            // 已有商品则不可修改，为空显示--
            return record.inquiryOrderNo ?? '--'
        }

    },
    {
        title: '原批复数量',
        dataIndex: 'originApprovedQuantity',
        width: 180,
        render: (_) => _ || '--'
    },
    {
        title: '已使用数量',
        dataIndex: 'alreadyUsedQuantity',
        width: 180,
        render: (_) => _ || '--'
    },
    {
        title: '原批复单价(元)',
        dataIndex: 'originApprovedUnitPrice',
        width: 180,
        render: (_) => _ || '--'
    },
    {
        title: '原批复总额(元)',
        dataIndex: 'originApprovedUnitPriceTotal',
        width: 180,
        render: (_, record) => record.originApprovedQuantity ? (record.originApprovedUnitPrice * record.originApprovedQuantity).toFixed(2) : '--'
    },
    ...hasExecutorUnitPrice && sceneType == 1 ? [{
        title: '原执行方单价(元)',
        dataIndex: 'originExecutorUnitPrice',
        width: 180,
        render: (_: number) => _ || '--'
    },
    {
        title: '原执行方总额(元)',
        dataIndex: 'originExecutorUnitPriceTotal',
        width: 180,
        render: (_: number, record: any) => record.originApprovedQuantity ? (record.originExecutorUnitPrice * record.originApprovedQuantity).toFixed(2) : '--'
    }] : [],
    ...sceneType === 1 ? [{
        title: '原合同单价(元)',
        dataIndex: 'originContractUnitPrice',
        width: 180,
        render: (_: number) => _ || '--'
    },
    {
        title: '原合同总额(元)',
        dataIndex: 'originContractUnitPriceTotal',
        width: 180,
        render: (_: number, record: any) => record.originContractUnitPrice ? (record.originContractUnitPrice * record.originApprovedQuantity).toFixed(2) : '--'
    }] : [],
    {
        dataIndex: 'applicationUnitPrice',
        title: (<span>
            <span style={{ color: 'red' }}>*</span>变更单价(元)
        </span>
        ),
        width: 180,
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            return (
                <Form.Item name={[realIndex, 'applicationUnitPrice']} rules={[{ required: true, message: '请输入变更单价(元)' }]}>
                    <InputNumber disabled={record.alreadyUsedQuantity > 0} min={0.01} max={99999999.99} controls={false} precision={2} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        dataIndex: 'applicationQuantity',
        title: (<span>
            <span style={{ color: 'red' }}>*</span>变更数量
        </span>
        ),
        width: 180,
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            return (
                <Form.Item name={[realIndex, 'applicationQuantity']} rules={[{ required: true, message: '请输入变更数量' }, {
                    validator: (_, value) => {
                        if (record.alreadyUsedQuantity > value) {
                            return Promise.reject('不能低于已使用数量')
                        }
                        return Promise.resolve()
                    }
                }
                ]}>
                    <InputNumber min={1} max={99999} controls={false} precision={0} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        dataIndex: 'applyTotalAmount',
        title: '变更总额(元)',
        width: 180,
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            return <Form.Item shouldUpdate={(prevValues, curValues) => {
                const prevItem = prevValues[fieldName]?.[realIndex];
                const curItem = curValues[fieldName]?.[realIndex];
                return prevItem?.applicationQuantity !== curItem?.applicationQuantity ||
                    prevItem?.applicationUnitPrice !== curItem?.applicationUnitPrice
            }}>
                {({ getFieldValue, setFieldValue }) => {
                    const item = getFieldValue(fieldName)?.[realIndex] || {}
                    const num = getNum(item.applicationUnitPrice, item.applicationQuantity)
                    console.log('change,num', num)
                    // setFieldValue(['priceList', index, 'applyTotalAmount'], num)
                    return <Form.Item name={[realIndex, 'applyTotalAmount']}>
                        <UpdateNum num={num} />
                    </Form.Item>
                }}
            </Form.Item>
        }

    }, {
        title: '浮动点位(基于基准价)',
        dataIndex: 'standardPrice',
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue(fieldName)?.[realIndex] || {}
                    const num = _ && item.applicationUnitPrice ? ((Number(item.applicationUnitPrice) - Number(_)) / Number(_)) * 100 : '--'
                    return !record.isCustomizable && record.standardPrice
                        ? isNumber(num)
                            ? `${round(num, 2).toFixed(2)}%(${record.standardPrice})`
                            : `--(${record.standardPrice})`
                        : '--'
                }}
            </Form.Item>
        }
    },
    ...hasExecutorUnitPrice && sceneType == 1 ? [{
        title: (<span>
            <span style={{ color: 'red' }}>*</span>变更执行方单价(元)
        </span>
        ),
        dataIndex: 'executorUnitPrice',
        render: (_: number, record: any, index: number) => {
            const realIndex = record.key ?? index
            return (
                <Form.Item name={[realIndex, 'executorUnitPrice']} rules={[{ required: true, message: '请输入变更执行方单价(元)' }]}>
                    <InputNumber disabled={record.alreadyUsedQuantity > 0} min={0.01} max={99999999.99} controls={false} precision={2} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        title: '变更执行方总额(元)',
        dataIndex: 'executorTotalAmount',
        render: (_: number, record: any, index: number) => {
            const realIndex = record.key ?? index
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue(fieldName)?.[realIndex] || {}
                    const num = getNum(item.executorUnitPrice, item.applicationQuantity)
                    return <Form.Item name={[realIndex, 'executorTotalAmount']}>
                        <UpdateNum num={num} />
                    </Form.Item>
                }}
            </Form.Item>
        }

    }] : [],
    ...sceneType == 1 ? [{
        title: (<span>
            <span style={{ color: 'red' }}>*</span>变更合同单价(元)
        </span>
        ),
        dataIndex: 'contractUnitPrice',
        render: (_: number, record: any, index: number) => {
            const realIndex = record.key ?? index
            return (
                <Form.Item name={[realIndex, 'contractUnitPrice']} rules={[{ required: true, message: '请输入变更合同单价(元)' }]}>
                    <InputNumber disabled={record.alreadyUsedQuantity > 0} min={0.01} max={99999999.99} controls={false} precision={2} placeholder="请输入" />
                </Form.Item>
            )
        }
    },
    {
        title: '变更合同总额(元)',
        dataIndex: 'contractTotalAmount',
        render: (_: number, record: any, index: number) => {
            const realIndex = record.key ?? index
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue(fieldName)?.[realIndex] || {}
                    const num = getNum(item.contractUnitPrice, item.applicationQuantity)
                    return <Form.Item name={[realIndex, 'contractTotalAmount']}>
                        <UpdateNum num={num} />
                    </Form.Item>
                }}
            </Form.Item>
        }
    }] : [],
    {
        title: '相近机型型号',
        width: 200,
        dataIndex: 'similarModel',
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            if (record.isChange) {
                return record.similarModel ?? '--'
            }
            return (
                <Form.Item name={[realIndex, 'similarModel']}
                    rules={[{ required: false, message: '请输入相近机型型号' }, {
                        validator: async (_: any, value: string) => {
                            if (value && (!REG_EXP[7].test(value))) {
                                throw new Error('请输入中英文、数字、标点符号、特殊符号')
                            }
                        }
                    }]}>
                    <Input placeholder="请输入" />
                </Form.Item>
            )
        }
    },

    {
        title: '相近机型编码',
        dataIndex: 'similarCode',
        width: 200,
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            console.log('record', record)
            if (record.isChange) {
                return record.similarCode ?? '--'
            }
            return (
                <Form.Item name={[realIndex, 'similarCode']}
                    rules={[{ required: false, message: '请输入相近机型编码' }, {
                        validator: async (_: any, value: string) => {
                            const reg = /[^a-zA-Z0-9]/g
                            if (value && (reg.test(value) || /\s+/g.test(value))) {
                                throw new Error('请输入英文、数字')
                            }
                        }
                    }]}>
                    <Input placeholder="请输入" />
                </Form.Item>
            )
        }
    }]

const getNumVal = (num: any) => {
    return isNumber(num) ? Number(num) : 0
}

const getMul = (num1: any, num2: any) => {
    return isNumber(num1) && isNumber(num2) ? Number(num1) * Number(num2) : 0
}

export const getApproveSummary = (list: any[]) => {
    console.log(list)
    const total: any = {
        originApprovedQuantity: 0,
        alreadyUsedQuantity: 0,
        originApprovedUnitPriceTotal: 0,
        originExecutorTotalAmount: 0,
        originContractTotalAmount: 0,
        applicationQuantity: 0,
        totalPrice: 0, // 变更总额
        totalAdjustPrice: 0, // 调整总额
        totalAdjustPriceAndPrice: 0, // 调整差额
        totalFixedUnitPrice: 0, // 定价总额
        totalFixedUnitPriceAndPrice: 0, // 定价差额
        changeExecutorTotalAmount: 0, // 变更执行方总额
        changeContractTotalAmount: 0, // 变更合同总额
        originContractUnitPriceTotal: 0,
        approvedQuantity: 0, // 批复数量
        totalApproved: 0, // 批复总额
        totalExecutorUnitPrice: 0, // 变更执行方总额(对应col_27 dataIndex)
        totalContractPrice: 0, // 变更合同总额(对应col_29 dataIndex)


        float_numerator: 0,
        float_denominator: 0,

        adj_base_numerator: 0,
        adj_base_denominator: 0,

        adj_change_numerator: 0,
        adj_change_denominator: 0,

        pricing_base_numerator: 0,
        pricing_base_denominator: 0,

        pricing_change_numerator: 0,
        pricing_change_denominator: 0,
    }

    list.forEach(item => {
        const qty = getNumVal(item.applicationQuantity);
        const approvedQty = getNumVal(item.approvedQuantity);
        const originQty = getNumVal(item.originApprovedQuantity);
        total.originContractUnitPriceTotal += getNumVal(item.originContractUnitPrice * item.originApprovedQuantity)
        
        total.originApprovedQuantity += originQty;
        total.alreadyUsedQuantity += getNumVal(item.alreadyUsedQuantity);
        total.originApprovedUnitPriceTotal += getMul(item.originApprovedUnitPrice, item.originApprovedQuantity);

        total.applicationQuantity += qty;

        const changeTotal = getMul(item.applicationUnitPrice, item.applicationQuantity);
        total.totalPrice += changeTotal;

  
        const adjTotal = getMul(item.adjustPrice, item.applicationQuantity);
        total.totalAdjustPrice += adjTotal;


        if (item.adjustPrice) {
            const diff = (Number(item.adjustPrice) - Number(item.applicationUnitPrice)) * qty;
            total.totalAdjustPriceAndPrice += diff;
        }


        const price = item.fixedUnitPrice;
        if (price) {
            const diff = (Number(price) - Number(item.applicationUnitPrice)) * qty;
            total.totalFixedUnitPriceAndPrice += diff;
            total.totalFixedUnitPrice += getMul(price, item.applicationQuantity);
        }


        total.totalExecutorUnitPrice += getMul(item.executorUnitPrice, item.applicationQuantity);
        total.totalContractPrice += getMul(item.contractUnitPrice, item.applicationQuantity);

  
        total.approvedQuantity += approvedQty;
        total.totalApproved += getMul(item.approvedUnitPrice, item.approvedQuantity);


        if (item.standardPrice) {
            const baseTotal = Number(item.standardPrice) * qty;
            total.float_numerator += changeTotal;
            total.float_denominator += baseTotal;
        }

        // 3. Adjust Point (Base Price)
        if (item.adjustPrice && item.standardPrice) {
            const baseTotal = Number(item.standardPrice) * qty;
            total.adj_base_numerator += getMul(item.adjustPrice, item.applicationQuantity);
            total.adj_base_denominator += baseTotal;
        }

        // 4. Adjust Point (Change Unit Price)
        if (item.adjustPrice && item.applicationUnitPrice) {
            total.adj_change_numerator += getMul(item.adjustPrice, item.applicationQuantity);
            total.adj_change_denominator += changeTotal;
        }

        // 5. Pricing Point (Base Price)
        const fixedPrice = item.fixedUnitPrice;
        if (fixedPrice && item.standardPrice) {
            const baseTotal = Number(item.standardPrice) * qty;
            total.pricing_base_numerator += getMul(fixedPrice, item.applicationQuantity);
            total.pricing_base_denominator += baseTotal;
        }

        // 6. Pricing Point (Change Unit Price)
        if (fixedPrice && item.applicationUnitPrice) {
            total.pricing_change_numerator += getMul(fixedPrice, item.applicationQuantity);
            total.pricing_change_denominator += changeTotal;
        }

    });

    const formatPercent = (val: number) => (val * 100).toFixed(2) + '%';


    total.price = total.float_denominator ? formatPercent(total.float_numerator / total.float_denominator - 1) : '--';


    total.adjustPoint = total.adj_base_denominator ? formatPercent(total.adj_base_numerator / total.adj_base_denominator - 1) : '--';

    total.adjustApplicationUnitPrice = total.adj_change_denominator ? formatPercent(total.adj_change_numerator / total.adj_change_denominator - 1) : '--';


    total.fixedPoint = total.pricing_base_denominator ? formatPercent(total.pricing_base_numerator / total.pricing_base_denominator - 1) : '--';

    total.fixedApplicationUnitPrice = total.pricing_change_denominator ? formatPercent(total.pricing_change_numerator / total.pricing_change_denominator - 1) : '--';
    
    total.totalPrice = total.totalPrice.toFixed(2)
    total.totalContractPrice = total.totalContractPrice.toFixed(2)
    return total;
}
const changeTypeColor: Record<number, string> = {
    1: 'processing',
    2: 'orange',
    3: 'error'
}

export const notShowDelKey = [
    'applicationQuantity',
    'applicationUnitPrice',
    'price',
    'adjustPrice',
    'adjustDifferenceApplicationUnitPrice',
    'totalAdjustPrice',
    'totalAdjustPriceAndPrice',
    'adjustApplicationUnitPrice',
    'adjustPoint',
    'fixedUnitPrice',
    'totalFixedUnitPrice',
    'totalFixedUnitPriceAndPrice',
    'fixedApplicationUnitPrice',
    'fixedPoint',
    'executorUnitPrice',
    'totalExecutorUnitPrice',
    'contractUnitPrice',
    'totalContractPrice',
    'approvedQuantity',
    'approvedUnitPrice',
    'totalApproved'
]

export const notShowDelKeyMap = notShowDelKey.reduce<Record<string, boolean>>((prev, next) => {
    prev[next] = true
    return prev
}, {})


export const getApproveDataAndTotal = (list: any[]) => {
    const normalList = list.filter(i => i.changeType !== 3);
    const deleteList = list.filter(i => i.changeType === 3);
    const newNormalList = normalList.map((i: any, index: number) => {
        return {
            ...i,
            key: index
        }
    })
    const newDeleteList = deleteList.map((i: any, index: number) => {
        // 删除的部分字段需要显示为--
        const newData = {
            ...i,
            key: index
        }
        notShowDelKey.forEach((ii) => {
            if (newData[ii]) {
                newData[ii] = undefined
            }
        })
        return newData
    })
    const normalTotal = getApproveSummary(newNormalList);
    const deleteTotal = getApproveSummary(newDeleteList);

    const normalSummaryRow = {
        ...normalTotal,
        indexToRender: '合计',
        changeType: null,
        key: 'normal_summary',
        isSummary: true
    };

    const deleteSummaryRow = {
        ...deleteTotal,
        indexToRender: '合计',
        changeType: null,
        key: 'delete_summary',
        isSummary: true
    };

    return [
        ...newNormalList,
        ...(newNormalList.length > 0 ? [normalSummaryRow] : []),
        ...newDeleteList,
        ...(newDeleteList.length > 0 ? [deleteSummaryRow] : [])
    ];
}

// 删除的部分render需要替换为--
const checkChangeTypeToShowNull = (data: any, record: any, render: any) => {
    if (record.changeType === 3) {
        return '--'
    } else {
        return render?.(data, record)
    }
}

export const commodityListColumnsForApprove: (param: any) => ColumnsType<any> = (params) => {
    const { dict, todoTask, setCheckState, sceneType, hasExecutorUnitPrice, approvalPass, type } = params
    const col = getCol({
        dict,
        todoTask,
        type
    })
    const status = {
        typeAll: true,
        type_1: sceneType == 1,
        approvalPass, // 变更单【已审批通过】
        showFlagB: hasExecutorUnitPrice,
    }
    const columns = [
        {
            ...col.col_1,
        },
        {
            title: '变更类型',
            dataIndex: 'changeType',
            width: 180,
            render: (text: number, record: any) => {
                if (!record.showCheckbox && record.indexToRender === '合计') return ''
                return text && text !== 4 ? <Tag
                    color={changeTypeColor[text] ?? ''}
                >
                    {dict?.finance_price_application_change_apply_change_type?.[text?.toString()] ?? '--'}
                </Tag> : '--'
            }
        },
        ...(status.typeAll && type != 'view' ? [col.col_32, col.col_33] : []),
        ...(status.type_1 ? [col.col_3] : []), // 关联咨询单
        // 商品型号/编码/规格/生产用编码/单位/是否标品/是否定制/询价单号
        ...(status.typeAll ? [col.col_5, col.col_6, col.col_7, col.col_8, col.col_9, col.col_10, col.col_11, col.col_12, {
            title: '原批复数量',
            dataIndex: 'originApprovedQuantity',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '已使用数量',
            dataIndex: 'alreadyUsedQuantity',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '原批复单价(元)',
            dataIndex: 'originApprovedUnitPrice',
            width: 180,
            render: (_: number) => _ || '--'
        },
        {
            title: '原批复总额(元)',
            dataIndex: 'originApprovedUnitPriceTotal',
            width: 180,
            render: (_: number, record: any) => record.originApprovedQuantity ? (record.originApprovedUnitPrice * record.originApprovedQuantity).toFixed(2) : '--'
            },] : []),
        ...sceneType === 1 ? [{
        title: '原合同单价(元)',
        dataIndex: 'originContractUnitPrice',
        width: 180,
        render: (_: number) => _ || '--'
    },
    {
        title: '原合同总额(元)',
        dataIndex: 'originContractUnitPriceTotal',
        width: 180,
        render: (_: number, record: any) => record.originContractUnitPrice ? (record.originContractUnitPrice * record.originApprovedQuantity).toFixed(2) : '--'
    }] : [],
        ...(status.typeAll ? [
            {
                ...col.col_20,
                title: '变更数量',
                render: (text: string, record: PriceListType) =>
                (record.originApprovedQuantity != record.applicationQuantity) && record.applicationQuantity && record?.changeType == 2 ?
                <span style={{ color: '#f59a24' }}>{getNumtoString(text, 'number') }</span> : getNumtoString(text, 'number')
        
            }, // 申请数量 => 变更数量
            {
                ...col.col_21,
                title: '变更单价',
                render: (text: string, record: PriceListType) => (record.originApprovedUnitPrice != record.applicationUnitPrice) && record.applicationUnitPrice && record?.changeType == 2?
                <span style={{ color: '#f59a24' }}>{getNumtoString(text, 'price') }</span> : getNumtoString(text, 'price')
            
            }, // 单价 => 变更单价
            {
                ...col.col_22,
                title: '变更总额',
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
            }, // 总额 => 变更总额
            ...type != 'view'? [col.col_23]: [], // 浮动点位-基准价
            col.col_34, // 调整单价
            ...type != 'view'?[{
                ...col.col_35,
                title: textAlignEnd('调整差价(元)(相比变更单价)'),
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_35.render)
                }
            }, // 调整差价-申请单价 =》 变更单价
            col.col_36, // 调整总额
            {
                ...col.col_37,
                title: textAlignEnd('调整差额(元)(相比变更总额)'),
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_37.render)
                }
            }, // 调整差额-申请总额 =》 变更总额
            {
                ...col.col_38,
                title: textAlignEnd('调整点位(元)(相比变更单价)'),
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_38.render)
                }
            }, // 调整点位-申请单价 =》 变更单价
            col.col_39, // 调整点位-基准价
            col.col_40, // 定价单价
            {
                ...col.col_41,
                title: textAlignEnd('定价差价(元)(相比变更单价)'),
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_41.render)
                }
            }, // 定价差价-申请单价 =》 变更单价
            col.col_42, // 定价总额
            {
                ...col.col_43,
                title: textAlignEnd('定价差额(元)(相比变更总额)'),
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_43.render)
                }
            }, // 定价差额-申请总额 =》 变更总额
            {
                ...col.col_44,
                title: textAlignEnd('定价点位(元)(相比变更单价)'),
                render: (data: any, record: any) => {
                    return checkChangeTypeToShowNull(data, record, col.col_44.render)
                }
            }]: [], // 定价点位-申请单价 =》 变更单价
            // 批复数量/单价/总额
            ...(status.typeAll && status.approvalPass ? [col.col_13, col.col_14, col.col_15] : []),
            ...type != 'view'?[col.col_45]:[], // 定价点位-基准价
        ] : []),
        // 执行方单价/总额 =》 变更执行方单价，变更执行方总额
        ...(status.type_1 && status.showFlagB ? [{
            ...col.col_26,
            title: '变更执行方单价',
            render: (text: string, record: PriceListType) => (record.originExecutorUnitPrice != record.executorUnitPrice) && record.executorUnitPrice && record?.changeType == 2?
                <span style={{ color: '#f59a24' }}>{getNumtoString(text, 'price') }</span> : getNumtoString(text, 'price')
            
        }, {
            ...col.col_27,
            title: '变更执行方总额',
            render: (text: string, record: PriceListType) => {
                const num = Number(record.executorUnitPrice) * Number(record.applicationQuantity)
                const origin = Number(record.originExecutorUnitPrice) * Number(record.applicationQuantity)
                return (num != origin) && num && record?.changeType == 2? <span style={{ color: '#f59a24' }}>{getNumtoString(num, 'price') }</span> : getNumtoString(num, 'price')
            }
        }] : []),
        // 合同单价/总额 =》 变更合同单价 ， 变更合同总额
        ...(status.type_1 ? [{
            ...col.col_28,
            title: '变更合同单价',
        }, {
            ...col.col_29,
            title: '变更合同总额',
        }] : []),
        // 相近机型/编码
        ...(status.typeAll ? [col.col_30, col.col_31] : []),
    ] as any

    return columns.map((col: any) => {
        const originalRender = col.render;
        return {
            ...col,
            render: (text: any, record: any, index: number) => {
                if (record.isSummary) {
                    if (record.indexToRender === '合计' && col.title === '序号') {
                        return '合计';
                    }
                    if (col.dataIndex) {
                        const val = record[col.dataIndex];
                        if (val !== undefined && val !== null) {
                            if (typeof val === 'number') {
                                if (col.title?.toString().includes('(元)')) {
                                    return val !== 0 ? lodashToFixed(val) : '--';
                                }
                                if (col.title?.toString().includes('数量')) {
                                    return val !== 0 ? val : '--';
                                }
                                return val !== 0 ? val : '--';
                            }
                            return val;
                        }
                    }
                    return '';
                }
                return originalRender ? originalRender(text, record, index) : text;
            }
        }
    })
}


// {
//   "id": 14,
//   "changeApplyId": 8,
//   "forecastQuotationId": 6,
//   "forecastQuotationPriceListId": 22,
//   "changeType": 2,
//   "declarationType": null,
//   "resourceCategory": null,
//   "consultId": null,
//   "consultItemId": null,
//   "consultItemCode": null,
//   "inquiryId": null,
//   "inquiryItemId": null,
//   "inquiryItemCode": null,
//   "inquiryType": null,
//   "commodityId": 1142,
//   "productionCodeId": null,
//   "commodityCode": "LM51416640",
//   "commodityModel": "FP-85WAS/G1(C3)(左式) 顶",
//   "productionCode": null,
//   "displayName": null,
//   "commoditySource": null,
//   "unit": "个",
//   "attribute": 1,
//   "isCustomization": 0,
//   "commodityClassification": 1,
//   "originApprovedQuantity": 1000,
//   "alreadyUsedQuantity": 7,
//   "originApprovedUnitPrice": 10,
//   "originApprovedTotalAmount": 10000,
//   "originApprovedConsignorUnitPrice": null,
//   "originExecutorUnitPrice": null,
//   "originExecutorTotalAmount": null,
//   "originContractUnitPrice": null,
//   "originContractTotalAmount": null,
//   "applicationUnitPrice": 10,
//   "applicationTotalAmount": 660,
//   "standardPriceFloatPoint": null,
//   "applicationQuantity": 66,
//   "approvedUnitPrice": null,
//   "approvedTotalAmount": null,
//   "approvedQuantity": null,
//   "consignorUnitPrice": null,
//   "approvedConsignorUnitPrice": null,
//   "executorUnitPrice": null,
//   "executorTotalAmount": null,
//   "contractUnitPrice": null,
//   "contractTotalAmount": null,
//   "similarModel": null,
//   "similarCode": null,
//   "adjustPrice": null,
//   "adjustPriceDiffApplicationUnitPrice": null,
//   "adjustTotalAmount": null,
//   "adjustTotalAmountDiffApplicationTotalAmount": null,
//   "applicationUnitPriceAdjustPoint": null,
//   "standardPriceAdjustPoint": null,
//   "fixedUnitPrice": null,
//   "fixedUnitPriceDiffApplicationUnitPrice": null,
//   "fixedTotalAmount": null,
//   "fixedTotalAmountDiffApplicationTotalAmount": null,
//   "applicationUnitPriceFixedUnitPricePoint": null,
//   "standardPriceFixedUnitPricePoint": null,
//   "standardPrice": null,
//   "commoditySpecificationList": null
// }


