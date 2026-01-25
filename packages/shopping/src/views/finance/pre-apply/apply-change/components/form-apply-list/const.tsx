import { ColumnsType, Form, Input, InputNumber, Tag, Tooltip, Typography } from "@shared/deps/antd"

import { isNumber, round } from "@shared/deps/lodash"
import { Schema } from "@/components/form-render"
import ConsultSelect from "../../../create/components/consult-select"
import { useEffect } from "react"
import { REG_EXP } from "@/const"
import { lodashToFixed, textAlignEnd } from "@/views/finance/price-apply/components/const"
import Template from "@/components/template"
import { getCol } from "../../../view/const"
import { changeTypeColor } from "../../../view/components/change-apply-record/const"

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
            if (record.isChange) {
                return record.inquiryOrderNo ?? '--'
            }
            const realIndex = record.key ?? index
            return <>
                <Form.Item name={[realIndex, 'inquiryOrderNo']} rules={[{ required: false, message: '请选择' }]}>
                    <ConsultSelect isCustomize={record.commoditySource == 1 ? 0 : 1} model={record.commodityModel} commodityId={record.commodityId} commodityProductionId={record.commodityProductionId} />
                </Form.Item>
            </>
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
        render: (_, record) => record.originApprovedQuantity ? record.originApprovedUnitPrice * record.originApprovedQuantity : '--'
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
        render: (_: number, record: any) => record.originApprovedQuantity ? record.originExecutorUnitPrice * record.originApprovedQuantity : '--'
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
        render: (_: number, record: any) => record.originContractUnitPrice ? record.originContractUnitPrice * record.originApprovedQuantity : '--'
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



export const commodityListColumnsForApprove: (param: any) => ColumnsType<any> = (params) => {
    const { dict, todoTask, setCheckState, sceneType, hasExecutorUnitPrice, approvalPass } = params
    console.log('todoTask', todoTask)
    const col = getCol({
        dict,
        todoTask,
        setCheckState
    })
    const status = {
        typeAll: true,
        type_1: sceneType === 1,
        approvalPass, // 变更单【已审批通过】
        showFlagB: hasExecutorUnitPrice,
    }
    return [
        col.col_1,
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
        ...(status.typeAll ? [col.col_32, col.col_33] : []),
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
            render: (_: number, record: any) => record.originApprovedQuantity ? record.originApprovedUnitPrice * record.originApprovedQuantity : '--'
        },] : []),
        ...(status.typeAll ? [
            {
                ...col.col_20,
                title: '变更数量',
            }, // 申请数量 => 变更数量
            {
                ...col.col_21,
                title: '变更单价',
            }, // 单价 => 变更单价
            {
                ...col.col_22,
                title: '变更总额',
            }, // 总额 => 变更总额
            col.col_23, // 浮动点位-基准价
            col.col_34, // 调整单价
            {
                ...col.col_35,
                title: textAlignEnd('调整差价(元)(相比变更单价)'),
            }, // 调整差价-申请单价 =》 变更单价
            col.col_36, // 调整总额
            {
                ...col.col_37,
                title: textAlignEnd('调整差额(元)(相比变更总额)'),
            }, // 调整差额-申请总额 =》 变更总额
            {
                ...col.col_38,
                title: textAlignEnd('调整点位(元)(相比变更单价)'),
            }, // 调整点位-申请单价 =》 变更单价
            col.col_39, // 调整点位-基准价
            col.col_40, // 定价单价
            {
                ...col.col_41,
                title: textAlignEnd('定价差价(元)(相比变更单价)'),
            }, // 定价差价-申请单价 =》 变更单价
            col.col_42, // 定价总额
            {
                ...col.col_43,
                title: textAlignEnd('定价差额(元)(相比变更总额)'),
            }, // 定价差额-申请总额 =》 变更总额
            {
                ...col.col_44,
                title: textAlignEnd('定价点位(元)(相比变更单价)'),
            }, // 定价点位-申请单价 =》 变更单价
            // 批复数量/单价/总额
            ...(status.typeAll && status.approvalPass ? [col.col_13, col.col_14, col.col_15] : []),
            col.col_45, // 定价点位-基准价
        ] : []),
        // 执行方单价/总额 =》 变更执行方单价，变更执行方总额
        ...(status.type_1 && status.showFlagB ? [{
            ...col.col_26,
            title: '变更执行方单价'
        }, {
            ...col.col_27,
            title: '变更执行方总额',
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