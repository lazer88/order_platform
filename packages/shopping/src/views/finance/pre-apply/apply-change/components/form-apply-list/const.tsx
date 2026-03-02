import { ColumnsType, Form, Input, InputNumber, Tag, Tooltip, Typography } from "@shared/deps/antd"

import { isNumber, round } from "@shared/deps/lodash"
import { Schema } from "@/components/form-render"
import ConsultSelect from "../../../create/components/consult-select"
import { useEffect } from "react"
import { REG_EXP } from "@/const"
import { lodashToFixed } from "@/views/finance/price-apply/components/const"
import Template from "@/components/template"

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

const propertyRender = (text: string, record: any) => {
    let tit = ''
    const list = record.commoditySpecificationList || record.propertyList // 新增的可能是propertyList属性
    if (list?.length > 0) {
        list?.map((i: { name: string; value: string, propertyName?: string, propertyValue?: string }, index: number) => {
            tit += list?.[index + 1]
                ? `${i.propertyName || i.name} : ${i.propertyValue || i.value},`
                : `${i.propertyName || i.name} : ${i.propertyValue || i.value}`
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
        render: propertyRender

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
        dataIndex: 'inquiryItemCode',
        title: '询价单号',
        width: 180,
        render: (_, record, index) => {
            // 已有商品则不可修改，为空显示--
            if (record.isChange || record.forecastQuotationPriceListId || record.forecastQuotationId) {
                return record.inquiryItemCode ?? '--'
            }
            const realIndex = record.key ?? index
            //【定制】商品 || （非标 & 生产用编码为空的商品），必须填写【询价单号】
            // 询价单号重复校验：不同商品之间使用了同个询价单号，需提示：询价单号重复
            const isRequired = record.commoditySource !== 1 || (record.attribute !== 1 && !record.productionCode)
            return <>
                <Form.Item name={[realIndex, 'inquiryItemId']} rules={[{ required: isRequired, message: '请选择询价单号' }, (form) => {
                    return {
                        validator: (_, value) => {
                            if (!value) return Promise.resolve()
                            const list = form?.getFieldValue(fieldName) || []
                            const isDuplicate = list.some((item: any, idx: number) => {
                                return idx !== realIndex && item.inquiryItemId === value
                            })
                            if (isDuplicate) {
                                return Promise.reject(new Error('询价单号重复'))
                            }
                            return Promise.resolve()
                        }
                    }
                }]}>
                    <ConsultSelect 
                        isCustomize={record.commoditySource == 1 ? 0 : 1} 
                        model={record.commodityModel} 
                        commodityId={record.commodityId} 
                        commodityProductionId={record.productionCodeId} 
                    />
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
        render: (_, record) => record.originApprovedQuantity ? lodashToFixed(record.originApprovedUnitPrice * record.originApprovedQuantity) : '--'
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
        render: (_: number, record: any) => record.originApprovedQuantity ? lodashToFixed(record.originExecutorUnitPrice * record.originApprovedQuantity) : '--'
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
        render: (_: number, record: any) => record.originContractUnitPrice ? lodashToFixed(record.originContractUnitPrice * record.originApprovedQuantity) : '--'
    }] : [],
    {
        dataIndex: 'applicationUnitPrice',
        title: (<span>
            <span style={{ color: 'red' }}>*</span>变更单价(元)
        </span>
        ),
        required: true,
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
        required: true,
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
                    const num = getNum(item?.applicationUnitPrice, item?.applicationQuantity)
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
        width: 160,
        render: (_, record, index) => {
            const realIndex = record.key ?? index
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue(fieldName)?.[realIndex] || {}
                    const num = _ && item?.applicationUnitPrice ? ((Number(item?.applicationUnitPrice) - Number(_)) / Number(_)) * 100 : '--'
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
        required: true,
        width: 160,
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
        width: 160,
        render: (_: number, record: any, index: number) => {
            const realIndex = record.key ?? index
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue(fieldName)?.[realIndex] || {}
                    const num = getNum(item?.executorUnitPrice, item?.applicationQuantity)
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
        required: true,
        width: 160,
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
        width: 160,
        render: (_: number, record: any, index: number) => {
            const realIndex = record.key ?? index
            return <Form.Item shouldUpdate>
                {({ getFieldValue }) => {
                    const item = getFieldValue(fieldName)?.[realIndex] || {}
                    const num = getNum(item?.contractUnitPrice, item?.applicationQuantity)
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
            if (record.isChange || record.forecastQuotationPriceListId || record.forecastQuotationId) {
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
            if (record.isChange || record.forecastQuotationPriceListId || record.forecastQuotationId) {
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
