import { Form, Input, Select, Typography, Table, Cascader, InputNumber, Space, Tooltip, DatePicker } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { FormInstance, Schema } from '@/components/form-render'
import SelectInput from './components/product-type'
import Template from '@/components/template'
import AsyncButton from '@shared/src/components/async-button'
import SearchCode from '../approval/components/search-code'
import dayjs from '@shared/deps/dayjs'
import { Decimal } from "@shared/deps"
import { debounce } from '@shared/deps/lodash'
import OverLine from '@/components/overLine'
import { uncodedMaterialColumn } from '@shared/src/views/consult-price/config'
import { ExclamationCircleOutlined } from '@ant-design/icons'

const ICascader = ({
	treeOptions,
	onChange,
	placeholder,
	value
}: {
	treeOptions: any
	value?: any
	onChange?: (e: any) => void
	placeholder?: string
}) => {
	return (
		<Cascader
			style={{ width: '300px' }}
			options={treeOptions}
			showCheckedStrategy="SHOW_CHILD"
			placeholder={placeholder}
			value={value}
			fieldNames={{
				label: 'name',
				value: 'id'
			}}
			onChange={val => onChange?.(val)}
		/>
	)
}
export const listStatusColor = (status: number) => {
	console.log(status)
	const obj: { [key: number]: string } = {
		21: '#F3B617', // 待提交
		90: '#45AF2E', // 已完结
		23: '#F03C3C', // 已驳回
		165: '#503FA6', // 答复中
		130: '#503FA6' // 已接单
	}
	return obj[status]
}
export const createConsultColumn = (params: any): ColumnsType<any> => {
	const { delFn, onSetModel, nonStandFn, form, treeOptions, channelId, showModel, hasDel, expandedRowKeys, setTabs } =
		params
	return [
		{
			title: '序号',
			render: (_, record, index) => index + 1
		},
		{
			width: 120,
			title: '操作',
			render: (_, record, index) => {
				const _setExpandedRowKeys = () => {
					if (expandedRowKeys.filter((s: number[]) => s === record.key).length) {
						setTabs({ expandedRowKeys: expandedRowKeys.filter((s: number[]) => s !== record.key) })
					} else {
						setTabs({ expandedRowKeys: [...expandedRowKeys, record.key] })
					}
				}
				return (
					<Space>
						{!!record.isCustomize && (
							<Typography.Link onClick={e => _setExpandedRowKeys()}>
								{expandedRowKeys.filter((n: number) => n === record.key).length ? '收起' : '加减物料'}
							</Typography.Link>
						)}
						<Form.Item
							noStyle
							shouldUpdate={(prev, cur) =>
								prev['inquiryCommodityDTOList'][index]?.isCustomize !==
								cur['inquiryCommodityDTOList'][index]?.isCustomize
							}
						>
							{({ getFieldValue }) => {
								const list = getFieldValue('inquiryCommodityDTOList')
								return (list[index]?.isCustomize == 1 || list[index]?.customeList) &&
									list[index].sourceType == 1 ? (
									<Form.Item
										name={[index, 'customItemList']}
										rules={[{ required: true, message: '请选择非标点' }]}
									>
										<Typography.Link
											onClick={() =>
												nonStandFn?.(
													index,
													list[index]?.commodityId,
													list[index]?.customItemList
												)
											}
										>
											非标点
										</Typography.Link>
									</Form.Item>
								) : (
									''
								)
							}}
						</Form.Item>
						{hasDel && (
							<Typography.Link type="danger" onClick={() => delFn?.(index)}>
								删除
							</Typography.Link>
						)}
					</Space>
				)
			}
		},
		{
			title: '引用咨询单',
			width: 180,
			dataIndex: 'consultCode',
			render: (_, record, index) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const list = getFieldValue('inquiryCommodityDTOList')
							return list[index].consultCode || '--'
						}}
					</Form.Item>
				)
			}
		},
		{
			title: '类目',
			dataIndex: 'categoryPathName',
			width: 300,
			render: (_, record, index) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const list = getFieldValue('inquiryCommodityDTOList')
							return list[index].sourceType == 2 ? (
								<Form.Item
									name={[index, 'categoryIdList']}
									rules={[
										{
											validator: async (_: any, value: string) => {
												if (!list[index].categoryId) {
													throw new Error('请选择类目')
												}
												return true
											}
										}
									]}
									initialValue={list[index].categoryIdList}
								>
									<ICascader
										value={list[index].categoryIdList}
										placeholder={list[index].categoryPathName}
										treeOptions={treeOptions}
										onChange={val =>
											form.setFieldValue(['inquiryCommodityDTOList', index], {
												...list[index],
												categoryId: val[val.length - 1],
												categoryIdList: val,
												categoryPathName: ''
											})
										}
									/>
								</Form.Item>
							) : (
								<>
									<Form.Item
										name={[index, 'categoryId']}
										hidden
										initialValue={list[index].categoryId}
									>
										<Input />
									</Form.Item>
									{list[index].categoryPathName}
								</>
							)
						}}
					</Form.Item>
				)
			}
		},
		{
			title: '商品型号',
			width: 300,
			dataIndex: 'commodityId',
			render: (_, record, index) => {
				return (
					<Form.Item name={[index, 'model']} rules={[{ required: true, message: '请输入商品型号' }]}>
						<SelectInput
							disabled={record.sourceType > 2}
							showModel={showModel}
							onSetModel={(res: object) => onSetModel(index, res)}
							channelId={channelId}
						/>
					</Form.Item>
				)
			}
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (_, record, index) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const isCustomize = getFieldValue('inquiryCommodityDTOList')
							return isCustomize[index].commodityCode || '--'
						}}
					</Form.Item>
				)
			}
		},
		{
			title: '生产用编码',
			dataIndex: 'commodityProductionCode',
			render: (_, record, index) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const isCustomize = getFieldValue('inquiryCommodityDTOList')
							return isCustomize[index].commodityProductionCode || '--'
						}}
					</Form.Item>
				)
			}
		},
		{
			title: '是否定制',
			dataIndex: 'isCustomize',
			render: (_, record, index) => {
				return (
					<Form.Item shouldUpdate>
						{({ getFieldValue }) => {
							const list = getFieldValue('inquiryCommodityDTOList')[index]
							return (
								<>
									<Form.Item
										name={[index, 'isCustomize']}
										rules={[{ required: true, message: '请选择' }]}
										// initialValue={0}
									>
										<Select
											placeholder="请选择"
											disabled={
												list.sourceType >= 2 || list.isCustomizable == false || !list.model
											}
											onChange={value => {
												form.setFieldValue(
													['inquiryCommodityDTOList', index, 'materialDetailList'],
													null
												)
												form.setFieldValue(
													['inquiryCommodityDTOList', index, 'customItemList'],
													null
												)
											}}
											options={[
												{ label: '定制', value: 1 },
												{ label: '非定制', value: 0 }
											]}
										></Select>
									</Form.Item>
									<Form.Item name={[index, 'isCustomizable']} hidden>
										<Input style={{ visibility: 'hidden' }} />
									</Form.Item>
									<Form.Item name={[index, 'commodityId']} hidden>
										<Input style={{ visibility: 'hidden' }} />
									</Form.Item>
									<Form.Item
										name={[index, 'materialDetailList']}
										hidden
										initialValue={record.materialDetailList}
									>
										<Input style={{ visibility: 'hidden' }} />
                                    </Form.Item>
                                    <Form.Item
										name={[index, 'signalCode']}
										hidden
										initialValue={record.signalCode}
									>
										<Input style={{ visibility: 'hidden' }} />
                                    </Form.Item>
									<Form.Item
										name={[index, 'commodityProductionId']}
										hidden
										initialValue={record.commodityProductionId}
									>
										<Input style={{ visibility: 'hidden' }} />
									</Form.Item>
								</>
							)
						}}
					</Form.Item>
				)
			}
		},
		{
			title: '数量',
			dataIndex: 'qty',
			width: 100,
			render: (_, record, index) => {
				return (
					<Form.Item name={[index, 'qty']} rules={[{ required: true, message: '请输入数量' }]}>
						<InputNumber disabled min={1} max={99999} controls={false} precision={0} placeholder="请输入" />
					</Form.Item>
				)
			}
		}
	]
}

export const createCodeConsultColumn = (params: any): ColumnsType<any> => {
    const { delFn, onSetModel, form, tabName, hasDel } =
        params
    return [
        {
            title: '序号',
            render: (_, record, index) => index + 1
        },
        {
            width: 120,
            title: '操作',
            render: (_, record, index) => {

                return (
                    <Space>
                        {hasDel && (
                            <Typography.Link type="danger" onClick={() => delFn?.(index)}>
                                删除
                            </Typography.Link>
                        )}
                    </Space>
                )
            }
        },
        ...tabName == 'coded' ? [
            {
                title: '商品型号',
                width: 450,
                dataIndex: 'model',
                render: (_, record, index) => {
                    return (
                        <Form.Item shouldUpdate>
                            {({ getFieldValue }) => {
                                const isCustomize = getFieldValue('inquiryCommodityDTOList')
                                return isCustomize[index].model || '--'
                            }}

                        </Form.Item>
                    )
                }
            },
            {
                title: '商品编码',
                width: 200,
                dataIndex: 'commodityCode',
                render: (_, record, index) => {
                    return (
                        <Form.Item shouldUpdate>
                            {({ getFieldValue }) => {
                                const isCustomize = getFieldValue('inquiryCommodityDTOList')
                                return isCustomize[index].commodityCode || '--'
                            }}
                        </Form.Item>
                    )
                }
            },
            {
                title: '生产用编码',
                width: 250,
                dataIndex: 'commodityProductionCode',
                render: (_, record, index) => {
                    return (
                        <Form.Item name={[index, 'commodityProductionCode']}
                            rules={[{ required: true, message: '请输入生产用编码' }, {
                                validator(rule, value, callback) {
                                    const msg = form.getFieldValue('inquiryCommodityDTOList')[index].tipMsg
                                    console.log(value, msg)
                                    if (value && msg) {
                                        callback(msg)
                                    } else {
                                        const reg = /[^0-9]/g
                                        if (value && reg.test(value[0])) {
                                            callback('请输入物料')
                                        }
                                        callback()
                                    }
                                }
                            }, {
                                validator(rule, value, callback) {
                                    const itemList = form.getFieldValue('inquiryCommodityDTOList').filter((i: any, idx: number) => {
                                        return (
                                            i.commodityProductionCode ==
                                            value &&
                                            idx != index
                                        )
                                    })
                                    const isRemplicate = itemList.length > 0
                                    if (value && isRemplicate) {
                                        callback('生产用编码存在重复')
                                    }
                                    callback()
                                },
                            }]} >
                            <SearchCode
                                type='coded'
                                onSetModel={(res: object) => onSetModel(index, res)}
                            />
                        </Form.Item>
                    )
                }
            },
            {
                title: '数量',
                dataIndex: 'qty',
                width: 100,
                render: (_, record, index) => {
                    return (
                        <Form.Item name={[index, 'qty']} rules={[{ required: true, message: '请输入数量' }]}>
                            <InputNumber min={1} max={99999} controls={false} precision={0} placeholder="请输入" />
                        </Form.Item>
                    )
                }
            }
        ] as ColumnsType<any> :uncodedMaterialColumn.map(o => ({
                title: o.required ? <>
                    <span style={{ color: '#FF5F67' }}> * </span>
                    {o.title}
                </> : o.title,
                width: o.width,
                dataIndex: o.dataIndex,
                render: (_, record, index) => {
                    return (
                        <Form.Item name={[index, o.dataIndex]} required={o.required} rules={[{ required: o.required, message: `请输入${o.title}` }]}>
                            {
                                o.widget == 'inputNumber' ? <InputNumber min={1} max={99999} controls={false} precision={0} placeholder="请输入" /> : <Input placeholder="请输入" maxLength={o.maxLength} />
                            }
                        </Form.Item>
                    )
                }
            })) as ColumnsType<any>
    ]
}

export const approveConsultColumn = (params: any) => {
    const {
        dict,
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
        tabName,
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
			width: 220,
			title: '操作',
			render: (_: any, record: any, index: number) => {
				const _setExpandedRowKeys = () => {
					if (expandedRowKeys.filter((s: number[]) => s === record.id).length) {
						setTabs({ expandedRowKeys: expandedRowKeys.filter((s: number[]) => s !== record.id) })
					} else {
						setTabs({ expandedRowKeys: [...expandedRowKeys, record.id] })
					}
				}
				return (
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
											{ title: '非标点', dataIndex: 'name', width: 90 },
											{ title: '非标点说明', dataIndex: 'instruction', width: 120 }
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
				)
			}
        },
        // {
        //     title: '核价申请状态',
        //     width: 140,
        //     dataIndex: 'applyPricingStatus',
        //     render: (_: number| undefined) => _ ? dict['consult_price_apply_pricing_status'].find((i: { label: string; value: number}) => i.value == _)?.label : '--'
        // },
		...tabName == 'device' ?[{
            title: '引用咨询单',
            width: 180,
			dataIndex: 'consultCode',
			render: (_: string) => _ || '--'
		},
		{
            title: '类目',
            width: 300,
			dataIndex: 'categoryPathName',
			render: (_: string) => _ || '--'
		}]: [],
		{
			title: '商品型号',
			dataIndex: 'model'
		},
		{
			title: '商品编码',
			dataIndex: 'commodityCode',
			render: (_: string) => _ || '--'
		},
		{
			title: '生产用编码',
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
                                    onSetModel={e => {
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
            width: 150,
			dataIndex: 'isCustomize',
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
                        width: 150,
						dataIndex: 'pricingApplyTime',
						render: (_: number) => _ ? dayjs(_).format('YYYY-MM-DD HH:mm:ss'): '--'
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
						dataIndex: 'financeDeptRepliedPrice'
					},
					{
						title: '业务部门财务答复单价（元）',
						dataIndex: 'businessDeptFinanceRepliedPrice'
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
						dataIndex: 'businessDeptBusinessRepliedPrice'
					}]
					.map(
						item =>
							visibleFieldTags?.includes(item.dataIndex) && {
								...item,
								title: (
									<>
										{type === 'edit' && editableFieldTags?.includes(item.dataIndex) && <span style={{ color: '#FF5F67' }}> * </span>}
										{item.title}
									</>
								),
								width: 190,
								render: (_: number, record: any) => {
									const allowEdit = type === 'edit' && editableFieldTags?.includes(item.dataIndex)
									return (
										<Template
											open={allowEdit}
											fillers={
												_? item.dataIndex == 'pricingFinishedDate'
													? dayjs(_)?.format('YYYY-MM-DD')
													: !item.widget ?
                                                 `${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})`
                                                    : _: '--'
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

export const referConsultColumn = ({ dict }: { dict: any }): ColumnsType<any> => {
	return [
		{
			title: '序号',
			render: (_, record, index) => index + 1
		},
		{
			width: 120,
			title: '咨询单号',
			dataIndex: 'code'
		},
		{
			title: '状态',
			dataIndex: 'status',
			render: _ => dict['consult_order_delivery_status'][_]
		},
		{
			title: '产品类型',
			dataIndex: 'productType',
			render: _ => dict['consult_product_type'][_]
		},
		{
			title: '类目',
			dataIndex: 'categoryPathName'
		},
		{
			title: '申请型号',
			dataIndex: 'applicationModel'
		},
		{
			title: '参考型号',
			dataIndex: 'referenceModel'
		}
	]
}

export const chooseConsultList: Schema = {
	type1: {
		title: '咨询单',
		type: 'string',
		widget: 'select',
		default: '1',
		props: {
			options: [
				{
					label: '技术咨询',
					value: '1'
				},
				{
					label: '货期咨询',
					value: '2'
				}
			]
		}
	},
	codeLike: {
		type: 'string',
		title: '咨询单号',
		max: 100,
		placeholder: '请输入咨询单号',
		props: {
			allowClear: true
		}
	},
	applicationModelLike: {
		type: 'string',
		title: '申请型号',
		max: 100,
		placeholder: '请输入申请型号',
		props: {
			allowClear: true
		}
	},
	referenceModelLike: {
		type: 'string',
		title: '参考型号',
		max: 100,
		placeholder: '请输入参考型号',
		props: {
			allowClear: true
		}
	}
}

export const chooseOpptyList: Schema = {
	projectNameLike: {
		type: 'string',
		title: '项目名称',
		max: 100,
		placeholder: '请输入项目名称'
	},
	projectCodeLike: {
		type: 'string',
		title: '项目编号',
		max: 100,
		placeholder: '请输入项目编号'
	}
}

export const opptyListColumns = (dict: any) => [
	{
		title: '序号',
		render: (_: number, record: any, index: number) => index + 1
	},
	{
		width: 250,
		title: '项目名称',
		dataIndex: 'name'
	},
	{
		title: '项目编号',
		dataIndex: 'projectCode'
	},
	{
		title: '项目类型',
		dataIndex: 'projectType',
		render: (_: number) => dict['oppty_project_type']?.[_]
	},
	{
		title: '项目状态',
		dataIndex: 'projectStatus',
		render: (_: number) => dict['oppty_project_status']?.[_]
	}
]

export const getMaterialItem = (item: any) => {
	const { commodityProductionCode, model, commodityCode, unit } = item
	console.log('item', item)
	return {
		type: 3,
		commodityProductionCode: commodityProductionCode,
		modelOrName: model,
		commodityCode,
		unit,
		qty: 1
	}
}

export const StatusColorConfig: { [key: number]: string } = {
	21: '#F3B617', // 待提交
	90: '#45AF2E', // 已完结
	23: '#F03C3C', // 已驳回
	165: '#503FA6', // 答复中
	130: '#503FA6' // 已接单
}

export const nonMaterialCreate = (isGree: boolean, dict: any) => {
    return [
        ...isGree ? [{
            label: '物料信息答疑联系人',
            name: 'materialInfoAnsweringUserId',
            required: true,
            widget: 'treeSelect',
            options: [],
            disabled: false
        }, {
            label: '物料信息答疑联系人电话',
            name: 'materialInfoAnsweringUserPhone',
            widget: 'text',
            disabled: false
        }] : [],
        {
            label: '关联项目',
            name: 'opptyProjectName',
            required: true,
            widget: 'inputNumber',
        }, {
            label: '项目编号',
            name: 'opptyProjectCode',
            widget: 'text',
        }, {
            label: '项目地址',
            name: 'address',
            widget: 'text',
        }, {
            label: '询价周期(天)',
            name: 'inquiryCycle',
            required: true,
            widget: 'inputNumber',
        }, {
            label: '项目周期(天)',
            name: 'projectCycle',
            required: true,
            widget: 'inputNumber',
        }, {
            label: '项目询价批次',
            name: 'projectInquiryBatch',
            required: true,
            widget: 'input',
            maxLength: 20
        }, {
            label: '询价类型',
            name: 'inquiryType',
            options: dict?.consult_price_wbm_inquiry_type,
            widget: 'select',
            required: true,
        
        }]
}