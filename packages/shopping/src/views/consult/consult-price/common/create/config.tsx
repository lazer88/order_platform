import { Form, Input, Select, Typography, Table, Cascader, InputNumber, Space, Tooltip, DatePicker } from '@shared/deps/antd'
import { ColumnsType } from '@shared/deps/antd'
import { FormInstance, Schema } from '@/components/form-render'
import SelectInput from './components/product-type'
import Template from '@/components/template'
import SearchCode from '../approval/components/search-code'
import dayjs from '@shared/deps/dayjs'
import { Decimal } from "@shared/deps"
import { debounce } from '@shared/deps/lodash'

export const ProjectInfo = [
	{
		label: '客户名称',
		key: 'customerName'
	},
	{
		label: '商机编号',
		key: 'opptyInfoCode'
	},
	{
		label: '商机名称',
		key: 'opptyInfoName'
	},
	{
		label: '项目类型',
		key: 'projectType',
		render: (val: number, dict: any) => {
			const item = Array.isArray(dict.oppty_project_type)
				? dict?.oppty_project_type?.find((i: { label: string; value: number }) => i.value == val).label
				: dict?.oppty_project_type?.[val]
			return item
		}
	},
	{
		label: '项目编号',
		key: 'projectCode'
	},
	{
		label: '项目名称',
		key: 'name'
	},
	{
		label: '合同单位',
		key: 'contractUnit'
	},
	{
		label: '业主单位',
		key: 'ownerName'
	},
	{
		label: '招标单位',
		key: 'tenderingUnit'
	},
	{
		label: '执行单位',
		key: 'executiveSubject'
	},
	{
		label: '执行单位联系人',
		key: 'executiveSubjectContactName'
	},
	{
		label: '执行单位联系方式',
		key: 'executiveSubjectContactNo'
	},
	{
		label: '行业大类',
		key: 'industryCategoryName'
	},
	{
		label: '行业细分',
		key: 'industrySegmentationName'
	},
	{
		label: '项目用途',
		key: 'projectUseName'
	},
	{
		label: '对口业务科室',
		key: 'correspondingBusinessDeptName'
	},
	{
		label: '项目地址',
		key: 'opptyProjectAddressVOS',
		render: (val: any) => {
			const value = val?.map((value: any) => !!value
				? `${value?.provinceName} ${value?.cityName} ${value?.downtownName} ${value?.detailAdress}`: '/')
			return value?.join('、')
		}
	},
	{
		label: '建筑面积',
		key: 'floorArea'
	},
	{
		label: '空调面积',
		key: 'airConditioningArea'
	},
	{
		label: '是否跨区',
		key: 'isCrossRegionType',
		render: (_: any, {}, val: any) =>
			val.crossRegionType ? (val.crossRegionType == 1 || val.crossRegionType == 2 ? '是' : '否') : '/'
	},
	{
		label: '跨区类型',
		key: 'crossRegionType',
		render: (val: number) => {
			const item = val && { 1: '跨市不跨司', 2: '跨司跨市' }[val]
			return item || '/'
		}
	},
	{
		label: '跨区结果',
		key: 'crossRegionApproveResult',
		render: (val: number, dict: any) => {
			const item = Array.isArray(dict.oppty_cross_regional_approval_result)
				? dict?.oppty_cross_regional_approval_result?.find(
						(i: { label: string; value: number }) => i.value == val
				  )?.label
				: dict?.oppty_cross_regional_approval_result?.[val]
			return val ? item : '/'
		}
	}
]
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
        ] as ColumnsType<any> : [
            {
                title: '物料名称',
                width: 180,
                required: true,
                dataIndex: 'materialName',
                maxLength: 100

            }, {
                title: '标书品牌指定范围',
                dataIndex: 'bidDocumentBrandScope',
                maxLength: 100
            }, {
                title: '型号',
                dataIndex: 'model',
                maxLength: 100
            }, {
                title: '产地',
                dataIndex: 'origin',
                maxLength: 100
            }, {
                title: '单位',
                required: true,
                maxLength: 20,
                dataIndex: 'unit'
            }, {
                title: '数量',
                required: true,
                widget: 'inputNumber',
                dataIndex: 'qty',
                max: 99999,
                default: 1
            }, {
                title: '产品参数、质保、配件要求',
                dataIndex: 'productParamsWarrantyAccessoryRequirements',
                maxLength: 500,
            }, {
                title: '标书或答疑中对产品检测报告及厂家资质要求',
                maxLength: 400,
                dataIndex: 'productTestingReportManufacturerQualification'
            }, {
                title: '同类项目使用的品牌及厂商及型号',
                maxLength: 100,
                dataIndex: 'similarProjectUseBrandManufacturerModel'
            }, {
                title: '是否有货期要求及货期多久',
                maxLength: 100,
                dataIndex: 'deliveryRequirementsAndDeliveryCycle'
            }, {
                title: '配送地址',
                maxLength: 100,
                dataIndex: 'deliveryAddress'
            }, {
                title: '备注',
                maxLength: 500,
                dataIndex: 'materialRemark'
            }].map(o => ({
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
        tabName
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
							!record.hasPricingFlag &&
							uneditableFieldTags?.includes('materialDetailList') && (
								<Typography.Link onClick={debounce(applyPrice, 800)}>申请核价</Typography.Link>
							)}
					</Space>
				)
			}
		},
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
						return editableFieldTags?.includes('materialDetailList') && record.isCustomize !== 1 ? (
							<Form.Item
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
										setTips(e.tipMsg)
									}}
								/>
							</Form.Item>
						) : (
							_ || '--'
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
						dataIndex: 'pricingApplyTime',
						render: (_: number) => dayjs(_).format('YYYY-MM-DD HH:mm:ss')
					},
					{
						title: '核价进度',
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
                                                                min={0.11}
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
export const approveUncodedConsultColumn = (params: any) => {
    const {
        visibleFieldTags,
        uneditableFieldTags,
        editableFieldTags,
        type,
        status,
        applyPrice,
        hasPricingFlag,
        tabName,
        onSetEdit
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
                        {index + 1}
                    </>
                )
            }
        },
        {
            width: 220,
            title: '操作',
            render: (_: any, record: any, index: number) => {
				
                return (
                    <Space>
                        {record.isCustomize == 1 && (
                            <Typography.Link onClick={e => onSetEdit()}>
                                {'收起'}
                            </Typography.Link>
                        )}
					
                        {editableFieldTags?.includes('applyPricing') &&
                            !record.hasPricingFlag &&
                            uneditableFieldTags?.includes('materialDetailList') && (
                                <Typography.Link onClick={debounce(applyPrice, 800)}>申请核价</Typography.Link>
                            )}
                    </Space>
                )
            }
        },
        ...(hasPricingFlag
            ? [{
                title: '核价受理编码',
                width: 180,
                dataIndex: 'pricingAcceptanceCode',
                render: (_: string) => _ || '--'
            },
            {
                title: '核价申请时间',
                dataIndex: 'pricingApplyTime',
                render: (_: number) => dayjs(_).format('YYYY-MM-DD HH:mm:ss')
            },
            {
                title: '核价申请人',
                dataIndex: 'pricingApplicationUserName'
            },
            {
                title: '指派科室领导审批',
                dataIndex: 'assignDeptLeaderUsername',
                render: (_: string) => _ || '--'
            },
            {
                title: '指定采购核价员邮箱号',
                dataIndex: 'assignProcPricingUserEmail',
                render: (_: string, record: any, index: number) => (
                    tabName == 'device' ?
                        <Form.Item shouldUpdate>
                            {({ getFieldValue }) => {
                                return editableFieldTags?.includes('materialDetailList') && record.isCustomize !== 1 ? (
                                    <Form.Item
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
                                        ]}
                                    >
                                    
                                    </Form.Item>
                                ) : (
                                    _ || '--'
                                )
                            }}
                        </Form.Item>
                        : _
                )
            },
            {
                title: '核价进度',
                dataIndex: 'pricingTask'
            },
            {
                title: '采购核价员核价说明',
                width: 130,
                dataIndex: 'qty'
            },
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
                    title: '业务部门业务答复单价（元）',
                    dataIndex: 'businessDeptBusinessRepliedPrice'
                },
                // {
                // 	title: '价格类型',
                // 	dataIndex: 'priceType',
                // 	widget: <Input maxLength={100} placeholder="请输入" />
                // },
                // {
                // 	title: '核价日期',
                // 	dataIndex: 'pricingFinishedDate',
                // 	widget: (
                // 		<DatePicker
                // 			disabledDate={current => {
                // 				return current && current > dayjs().endOf('day')
                // 			}}
                // 		/>
                // 	)
                // },
            ]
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
                                            _ ? item.dataIndex == 'pricingFinishedDate'
                                                ? dayjs(_)?.format('YYYY-MM-DD')
                                                : 
                                                    `${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})`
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
                                                            message: `请${item.dataIndex == 'pricingFinishedDate' ? '选择' : '输入'
                                                                }${item.title}`
                                                        }
                                                    ]}
                                                    initialValue={_}
                                                >
                                                        <InputNumber
                                                            style={{ width: '150px' }}
                                                            min={0.11}
                                                            placeholder="请输入"
                                                            max={99999999.99}
                                                            precision={2}
                                                            controls={false}
                                                        />
                                                </Form.Item>
                                                    { !!price ? `(总价：${new Decimal(price).mul(new Decimal(record.qty))})` : '--' }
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
                    render: (_: number, record: any) => _ ? `${_} (总价：${new Decimal(_).mul(new Decimal(record.qty))})` : '--'
                }
            ]
            : []),
        {
            width: 200,
            title: '物料名称',
            dataIndex: 'materialName',
        }, {
            width: 200,
            title: '标书品牌指定范围',
            dataIndex: 'bidDocumentBrandScope',
        }, {
            width: 200,
            title: '型号',
            dataIndex: 'model',
        }, {
            width: 200,
            title: '产地',
            dataIndex: 'origin',
        }, {
            width: 200,
            title: '单位',
            dataIndex: 'unit',
        }, {
            width: 200,
            title: '数量',
            dataIndex: 'qty',
        }, {
            width: 400,
            title: '产品参数、质保、配件要求',
            dataIndex: 'productParamsWarrantyAccessoryRequirements',
        }, {
            width: 200,
            title: '标书或答疑中对产品检测报告及厂家资质要求',
            dataIndex: 'productTestingReportManufacturerQualification',
        }, {
            width: 200,
            title: '同类项目使用的品牌及厂商及型号',
            dataIndex: 'similarProjectUseBrandManufacturerModel',
        }, {
            title: '是否有货期要求及货期多久',
            maxLength: 100,
            dataIndex: 'deliveryRequirementsAndDeliveryCycle'
        }, {
            title: '配送地址',
            maxLength: 100,
            dataIndex: 'deliveryAddress'
        }, {
            title: '备注',
            maxLength: 500,
            dataIndex: 'materialRemark'
        }]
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
    console.log( dict, dict?.consult_price_wbm_inquiry_type)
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