import { DatePicker, Form, Input, InputNumber, Space, Table, Tooltip, Typography } from '@shared/deps/antd'
import SearchCode from "./components/search-code"
import dayjs from '@shared/deps/dayjs'
import Template from "@/components/template"
import { Decimal } from "@shared/deps"
import AsyncButton from '@shared/src/components/async-button'
import { getBtnJurisdiction } from '@/utils'
import { getConsultPermission } from '@/views/consult/consult-order/futures/config'
import { CONSULT_TECHNICAL_PERMISSION } from '@/views/consult/technical/config'
import { ExclamationCircleOutlined } from '@ant-design/icons'
export const approveConsultColumn = (params: any) => {
    const {
        dict,
        tabName,
        visibleFieldTags,
        uneditableFieldTags,
        editableFieldTags,
        type,
        status,
        setTabs,
        expandedRowKeys,
        tips,
        setTips,
        applyPrice,
        hasPricingFlag,
        showReferModal,
        form
    } = params
    return [
        {
            title: '序号',
            width: 70,
            render: (_: any, record: any, index: number) => {
                return (
                    <>
                        <Form.Item name={'consultPriceItemId'} hidden initialValue={record.id}>
                            <Input />
                        </Form.Item>
                        <Form.Item name={'signalCode'} hidden initialValue={record.signalCode}>
							<Input />
                        </Form.Item>
                        <Form.Item name={'warningMsg'} hidden initialValue={record.warningMsg}>
							<Input />
						</Form.Item>
                        {index + 1}
                    </>
                )
            }
        },
        {
            width: 200,
            title: '操作',
            render: (_: any, record: any, index: number) => {
                const _setExpandedRowKeys = () => {
                    if (expandedRowKeys.filter((s: number[]) => s === record.id).length) {
                        setTabs({ expandedRowKeys: expandedRowKeys.filter((s: number[]) => s !== record.id) })
                    } else {
                        setTabs({ expandedRowKeys: [...expandedRowKeys, record.id] })
                    }
                }
                return record.isCustomize == 1 ||
                    record.customItemList?.length > 0 ||
                    (editableFieldTags?.includes('applyPricing') &&
                        !record.hasPricingFlag &&
                        uneditableFieldTags?.includes('materialDetailList')) ? (
                    <Space>
                        {record.isCustomize == 1 && (
                            <Typography.Link onClick={e => _setExpandedRowKeys()}>
                                {expandedRowKeys.filter((n: number) => n === record.id).length ? '收起' : '加减物料'}
                            </Typography.Link>
                        )}
                        {record.customItemList?.length > 0 && (
                            <Tooltip
                                color={'#ffffff'}
                                title={
                                    <Table
                                        dataSource={record.customItemList}
                                        columns={[
                                            { title: '非标点', dataIndex: 'name', width: 190 },
                                            { title: '非标点说明', dataIndex: 'instruction', width: 220 }
                                        ]}
                                        pagination={false}
                                    />
                                }
                            >
                                <Typography.Link>非标点</Typography.Link>
                            </Tooltip>
                        )}
                        {editableFieldTags?.includes('applyPricing') &&
                            record.applyPricingStatus == 1 &&
                            uneditableFieldTags?.includes('materialDetailList') && (
                                <AsyncButton type='link' onClick={async () => { await applyPrice() }}>申请核价</AsyncButton>
                            )}
                    </Space>
                ) : (
                    '--'
                )
                
            }
        },
        {
            title: '核价申请状态',
            width: 140,
            dataIndex: 'applyPricingStatus',
            render: (_: number| undefined) => _ ? dict['consult_price_apply_pricing_status'].find((i: { label: string; value: number}) => i.value == _)?.label : '--'
        },
        ...tabName == 'device' ?[{
            title: '引用咨询单',
            width: 180,
            dataIndex: 'consultCode',
            render: (_: string, record: any) => {
                const getPer = (type: number) => {
                    if (type == 4 && getBtnJurisdiction(getConsultPermission('futures').CHECK)) return true
                    if (type == 3 && getBtnJurisdiction(CONSULT_TECHNICAL_PERMISSION.CHECK)) return true
                    return false
                }
                return record.consultCode ? getPer(record.sourceType)? <Typography.Link onClick={() => showReferModal(record.sourceType, record.consultId, record.otherConsultProcessInstanceId)}> {record.consultCode}</Typography.Link> : record.consultCode: '--' 
            }
        },
        {
            title: '类目',
            width: 300,
            dataIndex: 'categoryPathName',
            render: (_: string) => _ || '--'
        }]: [],
        {
            title: '商品型号',
            dataIndex: 'model',
            width: 180,
        },
        {
            title: '商品编码',
            dataIndex: 'commodityCode',
            width: 180,
            render: (_: string) => _ || '--'
        },
        {
            title: '生产用编码',
            width: 200,
            dataIndex: 'commodityProductionCode',
            render: (_: string, record: any, index: number) => (
                tabName == 'device'?
                <Form.Item shouldUpdate>
                        {({ getFieldValue }) => {
                            const msg = getFieldValue('warningMsg')
                        return editableFieldTags?.includes('materialDetailList') && record.isCustomize !== 1 ? (
                            <><Form.Item
                                name={'commodityProductionCode'}
                                initialValue={_}
                                rules={[
                                    { required: true, message: '请输入生产用编码' },
                                    {
                                        validator: async (_: any, value: string) => {
                                            const reg = /[^a-zA-Z0-9]/g
                                            if (value && reg.test(value)) {
                                                throw new Error('请输入英文或数字')
                                            }
                                            return true
                                        }
                                    },
                                    {
                                        validator: async (_: any, value: string) => {
                                            if (value && tips) {
                                                throw new Error(tips)
                                            }
                                            return true
                                        }
                                    }
                                ]}
                            >
                                <SearchCode
                                    consultId={record.id}
                                    onSetModel={(e: any) => {
                                        form.setFieldsValue({signalCode: e.signalCode, warningMsg: e.warningMsg})
                                        setTips(e.tipMsg)
                                    }}
                                />
                            </Form.Item>
                            {msg && <Typography.Text type="warning"><ExclamationCircleOutlined style={{color: ''}} />{msg}</Typography.Text>}
                            </>
                        ) : (
                            <>{_} {msg && <div><Typography.Text type="warning"><ExclamationCircleOutlined style={{color: ''}} />{msg}</Typography.Text></div>}</>|| '--'
                        )
                    }}
                    </Form.Item>
                    :_
            )
        },
        ...tabName == 'device' ?[{
            title: '是否定制',
            dataIndex: 'isCustomize',
            width: 150,
            render: (_: number) => {
                return _ == 1 ? '定制' : '非定制'
            }
        }]: [],
        {
            title: '数量',
            width: 130,
            dataIndex: 'qty'
        },
        ...(hasPricingFlag
            ? [
                    {
                        title: '核价申请时间',
                        dataIndex: 'pricingApplyTime',
                        render: (_: number) =>_ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss'): '--'
                    },
                    {
                        title: '核价进度',
                        width: 130,
                        dataIndex: 'pricingTask'
                    }
              ]
            : []),
        ...(visibleFieldTags
            ? [
                    {
                        title: '财务部答复单价（元）',
                        dataIndex: 'financeDeptRepliedPrice',
                        
                    },
                    {
                        title: '业务部门财务答复单价（元）',
                        dataIndex: 'businessDeptFinanceRepliedPrice',
                    
                    },
                    {
                        title: '价格类型',
                        dataIndex: 'priceType',
                        widget: <Input maxLength={100} placeholder="请输入" />
                    },
                    {
                        title: '核价日期',
                        dataIndex: 'pricingFinishedDate',
                        widget: (
                            <DatePicker
                                disabledDate={current => {
                                    return current && current > dayjs().endOf('day')
                                }}
                            />
                        )
                    },
                    {
                        title: '业务部门业务答复单价（元）',
                        dataIndex: 'businessDeptBusinessRepliedPrice',
                    }
              ]
                    .map(
                        item =>
                            visibleFieldTags?.includes(item.dataIndex) && {
                                ...item,
                                title: (
                                    <>
                                        {type === 'edit' && editableFieldTags?.includes(item.dataIndex) && (
                                            <span style={{ color: '#FF5F67' }}> * </span>
                                        )}
                                        {item.title}
                                    </>
                                ),
                                width: 290,
                                render: (_: number,record: any) => {
                                    const allowEdit = type === 'edit' && editableFieldTags?.includes(item.dataIndex)
                                    return (
                                        <Template
                                            open={allowEdit}
                                            fillers={
                                                _? item.dataIndex == 'pricingFinishedDate' && _
                                                    ? dayjs(_)?.format('YYYY-MM-DD')
                                                    : 
                                                    !item.widget ?
                                                     `${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})`
                                                    : _
                                                    : '--'
                                            }
                                        >
                                            <Form.Item shouldUpdate>
                                                {({ getFieldValue }) => {
                                                    const price = getFieldValue(item.dataIndex)
                                                    return (<><Form.Item
                                                        name={item.dataIndex}
                                                        rules={[
                                                            {
                                                                required: true,
                                                                message: `请${
                                                                    item.dataIndex == 'pricingFinishedDate' ? '选择' : '输入'
                                                                }${item.title}`
                                                            }
                                                        ]}
                                                        initialValue={_}
                                                    >
                                                        {item.widget || (
                                                            <InputNumber
                                                                style={{ width: '150px' }}
                                                                min={0.01}
                                                                placeholder="请输入"
                                                                max={99999999.99}
                                                                precision={2}
                                                                controls={false}
                                                            />
                                                        )}
                                                    </Form.Item>
                                                    {!item.widget? !!price?`(总价：${new Decimal(price).mul(new Decimal(record.qty))})`: '--':''}
                                                </>
                                            )
                                        }}
                                            </Form.Item>
                                        </Template>
                                    )
                                }
                            }
                    )
                    .filter(Boolean)
            : []),
        ...(status == 90 && visibleFieldTags?.includes('inquiryResultsPrice')
            ? [
                    {
                        title: '询价结果单价（元）',
                        dataIndex: 'inquiryResultsPrice',
                        render: (_: number, record: any) => _?`${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})` : '--'
                    }
              ]
            : [])
    ]
}
